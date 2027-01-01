// Fulcrum live backend — Vercel serverless API backed by a private
// Vercel Blob store (fulcrum-backend-data). One JSON document holds the
// catalogue/users/orders; seeded from api/_seed.json on first use.
// The Express/Prisma server in server/ remains the long-term backend;
// this gives the live site a real persistent API today: products load
// from here and admin price/stock edits persist and reflect storefront.
//
// Email OTP login env (set in Vercel, never in code): Brevo preferred
// (BREVO_API_KEY + EMAIL_FROM, optional EMAIL_FROM_NAME), or SMTP
// (SMTP_HOST + SMTP_PORT + SMTP_USER + SMTP_PASS + EMAIL_FROM,
// optional EMAIL_FROM_NAME; port 465 = implicit TLS, 587 = STARTTLS).
// EMAIL_FROM may be "Fulcrum <no-reply@example.com>" or a plain address
// (the domain/address must be a verified sender with the provider).
// Without a provider, email OTP request returns
// 503 EMAIL_OTP_NOT_CONFIGURED (no fake send, OTP never returned) and
// the UI directs users to the password option.
// OTP_TEST_MODE=1 is a local-test-only hook: no email/SMS is sent and
// the OTP is returned as testOtp so automated tests can complete the
// flow. Never enable OTP_TEST_MODE in production.
// Phone OTP endpoints below are dormant (UI no longer offers them);
// their MSG91/Twilio env is documented where they are defined.
import { put, get } from '@vercel/blob';
import { handleUpload } from '@vercel/blob/client';
import crypto from 'node:crypto';
import net from 'node:net';
import tls from 'node:tls';
import seed from './_seed.json' with { type: 'json' };

// Admin image uploads and doctor documents arrive as base64 JSON.
// Vercel's default body-parser limit (~1 MB) silently drops larger
// bodies, leaving req.body empty — raise it so uploads up to the
// per-file limits below (2 MB image / 5 MB document) parse correctly.
export const config = { api: { bodyParser: { sizeLimit: '10mb' } } };

const DB_PATH = 'fulcrum-db-v1.json';
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@fulcrumcosmotech.com').toLowerCase();
const JWT_SECRET = process.env.JWT_SECRET || '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

const now = () => new Date().toISOString();

// Online payment is live only when Razorpay keys are set in Vercel env
// (RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET). Until then orders are saved
// as PENDING_PAYMENT and the UI shows a clean order-placed message —
// Razorpay is never opened without a key.
const paymentConfigured = () =>
  Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);

// Person-name formatting, mirrored from src/lib/formatName.js:
// "syed salman" -> "Syed Salman". Person names only — never
// clinic/business/product names (acronyms stay untouched).
const NAME_TITLES = new Set(['dr', 'mr', 'mrs', 'ms', 'miss', 'prof', 'er', 'adv']);
const formatNameSegment = (segment) => {
  if (!segment) return segment;
  const lower = segment.toLowerCase();
  if (NAME_TITLES.has(lower)) return lower.charAt(0).toUpperCase() + lower.slice(1);
  const letters = segment.replace(/[^A-Za-z]/g, '');
  if (!letters) return segment;
  const isAllCaps = letters === letters.toUpperCase();
  const isAllLower = letters === letters.toLowerCase();
  if (isAllCaps && letters.length <= 2) return segment; // initials: AJ, KP
  if (isAllCaps || isAllLower) {
    return segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase();
  }
  return segment.charAt(0).toUpperCase() + segment.slice(1);
};
const formatPersonName = (value) => {
  const name = String(value ?? '').trim().replace(/\s+/g, ' ');
  if (!name) return '';
  return name.split(' ').map((word) => word.split(/([-'.])/)
    .map((part) => (part === '-' || part === "'" || part === '.' ? part : formatNameSegment(part)))
    .join('')).join(' ');
};
const uid = (p) => `${p}_${crypto.randomUUID()}`;
const b64u = (b) => Buffer.from(b).toString('base64url');

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const calc = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(calc));
}
function signToken(user) {
  const header = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64u(JSON.stringify({
    sub: user.id, email: user.email, role: user.role,
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 3600,
  }));
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}
function verifyToken(token) {
  try {
    const [header, payload, sig] = String(token || '').split('.');
    if (!header || !payload || !sig || !JWT_SECRET) return null;
    const expect = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return null;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch { return null; }
}

// Indian mobile normalisation: accepts 9876543210 / +91 / 91 / 0 prefix.
function normalizePhone(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : null;
}
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_MAX_PER_HOUR = 5;
const otpHash = (phone, otp) =>
  crypto.createHmac('sha256', JWT_SECRET).update(`otp:${phone}:${otp}`).digest('hex');
function otpProviderConfigured() {
  return Boolean(
    (process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) ||
    (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN &&
      (process.env.TWILIO_FROM_NUMBER || process.env.TWILIO_MESSAGING_SERVICE_SID))
  );
}
async function sendOtpSms(phone, otp) {
  if (process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) {
    const params = new URLSearchParams({
      template_id: process.env.MSG91_TEMPLATE_ID,
      mobile: phone.replace('+', ''),
      otp,
    });
    if (process.env.MSG91_SENDER_ID) params.set('sender', process.env.MSG91_SENDER_ID);
    const r = await fetch(`https://control.msg91.com/api/v5/otp?${params}`, {
      method: 'POST',
      headers: { authkey: process.env.MSG91_AUTH_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ otp }),
    });
    if (!r.ok) throw new Error(`MSG91 OTP send failed (${r.status})`);
    return;
  }
  // Twilio
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const form = new URLSearchParams({
    To: phone,
    Body: `Your Fulcrum verification code is ${otp}. It is valid for 5 minutes.`,
  });
  if (process.env.TWILIO_MESSAGING_SERVICE_SID) form.set('MessagingServiceSid', process.env.TWILIO_MESSAGING_SERVICE_SID);
  else form.set('From', process.env.TWILIO_FROM_NUMBER);
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form,
  });
  if (!r.ok) throw new Error(`Twilio OTP send failed (${r.status})`);
}


// ---------- email OTP auth (primary sign-in method) ----------
function normalizeEmail(value) {
  const email = String(value || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254 ? email : null;
}
const emailOtpHash = (email, otp) =>
  crypto.createHmac('sha256', JWT_SECRET).update(`email-otp:${email}:${otp}`).digest('hex');
function parseEmailFrom() {
  const raw = String(process.env.EMAIL_FROM || '').trim();
  const m = raw.match(/^(.*?)\s*<([^<>]+)>$/);
  const email = normalizeEmail(m ? m[2] : raw);
  if (!email) return null;
  const name = String(process.env.EMAIL_FROM_NAME || (m ? m[1].replace(/^"|"$/g, '').trim() : '') || 'Fulcrum Cosmotech');
  return { email, name };
}
function emailProviderConfigured() {
  if (!parseEmailFrom()) return false;
  return Boolean(
    process.env.BREVO_API_KEY ||
    (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );
}
const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function otpEmailContent(otp) {
  const subject = `${otp} is your Fulcrum verification code`;
  const text = [
    'Fulcrum Cosmotech', '',
    `Your verification code is: ${otp}`, '',
    'Enter this code to sign in or create your account.',
    'It is valid for 5 minutes and can be used once.', '',
    'If you did not request this code, you can ignore this email.',
  ].join('\n');
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px 28px;border-top:6px solid #0B4DA2">
    <div style="font-size:22px;font-weight:800;color:#0B4DA2">fulcrum</div>
    <div style="font-size:12px;letter-spacing:2px;color:#64748b;margin-bottom:24px">COSMOTECH</div>
    <h1 style="font-size:20px;margin:0 0 12px">Your verification code</h1>
    <p style="font-size:15px;line-height:1.5;color:#334155;margin:0 0 20px">Enter this code to sign in or create your Fulcrum account. It is valid for <strong>5 minutes</strong> and can be used once.</p>
    <div style="font-size:36px;font-weight:800;letter-spacing:10px;text-align:center;background:#EBF3FF;color:#0B4DA2;border-radius:12px;padding:18px 8px 18px 18px">${escapeHtml(otp)}</div>
    <p style="font-size:13px;line-height:1.5;color:#64748b;margin:20px 0 0">If you did not request this code, you can safely ignore this email. Never share this code with anyone.</p>
  </div></body></html>`;
  return { subject, text, html };
}
async function sendEmailBrevo(to, { subject, text, html }) {
  const from = parseEmailFrom();
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { email: from.email, name: from.name },
      to: [{ email: to }],
      subject, textContent: text, htmlContent: html,
    }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Brevo email send failed (${r.status}) ${data.code || ''} ${data.message || ''}`.trim());
  console.log('Brevo email accepted', { messageId: data.messageId || null, sender: from.email });
}
// Minimal SMTP client (no extra dependency): implicit TLS on 465,
// STARTTLS upgrade on other ports when the server advertises it,
// AUTH LOGIN. Enough for transactional OTP mail via standard relays.
function sendEmailSmtp(to, { subject, text, html }) {
  const from = parseEmailFrom();
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const boundary = `fulcrum-${crypto.randomBytes(12).toString('hex')}`;
  const encodeHeader = (v) => `=?UTF-8?B?${Buffer.from(String(v)).toString('base64')}?=`;
  const message = [
    `From: ${encodeHeader(from.name)} <${from.email}>`,
    `To: <${to}>`,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${from.email.split('@')[1]}>`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(text).toString('base64').replace(/(.{76})/g, '$1\r\n'),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(html).toString('base64').replace(/(.{76})/g, '$1\r\n'),
    `--${boundary}--`,
    '',
  ].join('\r\n').replace(/^\./gm, '..');

  return new Promise((resolve, reject) => {
    let socket = null;
    let buffer = '';
    let settled = false;
    const waiters = [];
    const fail = (e) => {
      if (settled) return; settled = true;
      try { socket?.destroy(); } catch { /* noop */ }
      reject(e instanceof Error ? e : new Error(String(e)));
    };
    const timer = setTimeout(() => fail(new Error('SMTP send timed out')), 15000);
    const onData = (chunk) => {
      buffer += chunk.toString('utf8');
      let idx;
      while ((idx = buffer.indexOf('\r\n')) >= 0) {
        const line = buffer.slice(0, idx); buffer = buffer.slice(idx + 2);
        // Final line of a (possibly multi-line) reply: "250 text".
        if (/^\d{3} /.test(line) && waiters.length) waiters.shift()(line);
        else if (/^\d{3}-/.test(line) && waiters.length) waiters[0].lines?.push(line);
      }
    };
    const attach = (sock) => { socket = sock; sock.on('data', onData); sock.on('error', fail); };
    const reply = () => new Promise((res) => { const fn = (line) => res(line); fn.lines = []; waiters.push(fn); });
    const cmd = async (line, expect) => {
      const pending = reply();
      socket.write(`${line}\r\n`);
      const res = await pending;
      const code = Number(res.slice(0, 3));
      if (expect && !expect.includes(code)) throw new Error(`SMTP command failed (${code})`);
      return res;
    };
    (async () => {
      // Connect (implicit TLS for 465, plain + STARTTLS otherwise).
      await new Promise((res, rej) => {
        const sock = port === 465
          ? tls.connect({ host, port, servername: host }, res)
          : net.connect({ host, port }, res);
        attach(sock);
        sock.once('error', rej);
      });
      const greeting = await reply();
      if (!greeting.startsWith('220')) throw new Error('SMTP greeting failed');
      await cmd(`EHLO ${from.email.split('@')[1]}`, [250]);
      if (port !== 465) {
        // Upgrade when offered (required by most relays on 587).
        let starttlsOk = false;
        try { await cmd('STARTTLS', [220]); starttlsOk = true; }
        catch (e) { if (port === 587) throw e; } // 587 must be encrypted
        if (starttlsOk) {
          const plain = socket;
          plain.removeAllListeners('data'); plain.removeAllListeners('error');
          await new Promise((res, rej) => {
            const secure = tls.connect({ socket: plain, servername: host }, res);
            attach(secure);
            secure.once('error', rej);
          });
          buffer = '';
          await cmd(`EHLO ${from.email.split('@')[1]}`, [250]);
        }
      }
      await cmd('AUTH LOGIN', [334]);
      await cmd(Buffer.from(user).toString('base64'), [334]);
      await cmd(Buffer.from(pass).toString('base64'), [235]);
      await cmd(`MAIL FROM:<${from.email}>`, [250]);
      await cmd(`RCPT TO:<${to}>`, [250, 251]);
      await cmd('DATA', [354]);
      const pending = reply();
      socket.write(`${message}\r\n.\r\n`);
      const done = await pending;
      if (!done.startsWith('250')) throw new Error('SMTP message rejected');
      try { await cmd('QUIT', [221]); } catch { /* message already accepted */ }
      clearTimeout(timer);
      if (!settled) { settled = true; socket.end(); resolve(); }
    })().catch((e) => { clearTimeout(timer); fail(e); });
  });
}
async function sendEmail(to, content) {
  if (process.env.BREVO_API_KEY) return sendEmailBrevo(to, content);
  return sendEmailSmtp(to, content);
}
async function sendOtpEmail(to, otp) {
  return sendEmail(to, otpEmailContent(otp));
}

// ---------- notification emails (orders + leads) ----------
// Sent from the same verified Brevo sender as OTP. A notification
// failure must never break an order or form submission: log only.
const NOTIFY_EMAIL = () => normalizeEmail(process.env.NOTIFY_EMAIL)
  || parseEmailFrom()?.email || 'fcosmotech@gmail.com';
// ---------- size + bundle pricing (Salman, 1 Jan 2027) ----------
// Products come in 15 / 30 / 50 mL. Stored pricePaise is the 50 mL
// price; 30 mL = 75%, 15 mL = 50%, rounded to the nearest rupee.
// Bundle offer on personal items: 2 items = 5% off, 3+ = 10% off
// (total quantity). Server computes all money; client prices are
// never trusted. Keep in sync with src/lib/pricing.js.
const SIZE_OPTIONS_ML = [15, 30, 50];
const SIZE_PRICE_FACTOR = { 15: 0.5, 30: 0.75, 50: 1 };
const normalizeSizeMl = (value) => {
  const n = Number(String(value ?? '').replace(/[^\d.]/g, ''));
  return SIZE_OPTIONS_ML.includes(n) ? n : 50;
};
const sizeLabel = (sizeMl) => `${normalizeSizeMl(sizeMl)} mL`;
const sizePricePaise = (basePricePaise, sizeMl) =>
  Math.round((Number(basePricePaise) || 0) / 100 * SIZE_PRICE_FACTOR[normalizeSizeMl(sizeMl)]) * 100;
const bundleRateForQuantity = (qty) => (qty >= 3 ? 0.10 : qty >= 2 ? 0.05 : 0);
// lines: [{ unitPricePaise, quantity }] (personal only)
const bundleTotalsPaise = (lines) => {
  const subtotalPaise = lines.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0);
  const quantity = lines.reduce((sum, i) => sum + i.quantity, 0);
  const bundleRate = bundleRateForQuantity(quantity);
  const bundleDiscountPaise = Math.round(subtotalPaise / 100 * bundleRate) * 100;
  return { subtotalPaise, bundleRate, bundleDiscountPaise, totalPaise: subtotalPaise - bundleDiscountPaise };
};
const inr = (paise) => `\u20B9${(Number(paise || 0) / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
function notificationContent(heading, lines) {
  const text = ['Fulcrum Cosmotech', '', heading, '', ...lines, '',
    'This is an automated message from the Fulcrum Cosmotech website.'].join('\n');
  const rows = lines.map((l) => `<p style="font-size:15px;line-height:1.55;color:#334155;margin:0 0 8px">${escapeHtml(l)}</p>`).join('');
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px 28px;border-top:6px solid #0B4DA2">
    <div style="font-size:22px;font-weight:800;color:#0B4DA2">fulcrum</div>
    <div style="font-size:12px;letter-spacing:2px;color:#64748b;margin-bottom:24px">COSMOTECH</div>
    <h1 style="font-size:20px;margin:0 0 16px">${escapeHtml(heading)}</h1>
    ${rows}
    <p style="font-size:13px;line-height:1.5;color:#64748b;margin:20px 0 0">This is an automated message from the Fulcrum Cosmotech website.</p>
  </div></body></html>`;
  return { text, html };
}
async function notifyByEmail(to, subject, heading, lines) {
  try {
    const target = normalizeEmail(to);
    if (!target || !emailProviderConfigured()) {
      console.log('Notification email skipped (no recipient/provider)', { subject });
      return false;
    }
    await sendEmail(target, { subject, ...notificationContent(heading, lines) });
    console.log('Notification email sent', { subject, to: target });
    return true;
  } catch (e) {
    console.error('Notification email failed (submission unaffected)', subject, e.message);
    return false;
  }
}
const leadLines = (lead, fields) => fields
  .filter(([key]) => lead[key] !== undefined && lead[key] !== null && String(lead[key]).trim() !== '')
  .map(([key, label]) => `${label}: ${lead[key]}`);

function freshDb() {
  return {
    version: 1, seededAt: now(),
    brands: seed.brands || [], categories: seed.categories, products: seed.products, technologies: seed.technologies,
    users: [], orders: [], quotes: [], enquiries: [], academyApplications: [],
    addresses: [], carts: {}, otpChallenges: [], emailOtpChallenges: [], doctorVerifications: [], channelPartners: [], commissions: [],
    doctorDocuments: [],
    // Admin-editable settings. Commission default 0%: no commission is
    // generated until admin sets a rate here or on the partner record.
    settings: { commissionRateBps: 0 },
  };
}

// Catalogue merge: add any seed brands/categories/products missing from
// the live Blob DB by id/slug only. Existing records (incl. admin
// price/stock edits), users, orders and leads are never overwritten.
// v2 deactivated the old HEXA-COMPLEX placeholder peel. v3 adds the
// multi-brand layer (Brand -> Series/Category -> Products): seed brands
// are merged in, and existing categories/products get brandId backfilled
// from the seed mapping (or audience/category heuristics) only where
// brandId is missing — admin-assigned brands are never changed.
const CATALOGUE_VERSION = 3;
const slugify = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- product media (photos + videos) ----------
// Salman, 24 Dec 2026: any number of photos/videos per product. A
// generous safety cap stops accidents/runaway uploads only.
const MAX_PRODUCT_MEDIA = 30;
const VIDEO_TYPES = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
const mediaTypeOf = (entry) => {
  if (entry?.mediaType === 'video' || entry?.mediaType === 'image') return entry.mediaType;
  const ct = String(entry?.contentType || '').toLowerCase();
  if (ct.startsWith('video/')) return 'video';
  return /\.(mp4|webm|mov)(\?|#|$)/i.test(String(entry?.url || entry?.pathname || '')) ? 'video' : 'image';
};
const normaliseMedia = (list) => (Array.isArray(list) ? list : [])
  .filter((m) => m && m.url)
  .map((m, i) => ({ ...m, mediaType: mediaTypeOf(m), sortOrder: i }));
const mediaEntry = (url, name, mediaType, contentType) => ({
  id: uid('img'), url, altText: name, mediaType,
  ...(contentType ? { contentType } : {}),
});
function mergeSeedCatalogue(db) {
  let changed = false;
  if (!Array.isArray(db.brands)) { db.brands = []; changed = true; }
  for (const brand of seed.brands || []) {
    if (!db.brands.some((b) => b.id === brand.id || b.slug === brand.slug)) {
      db.brands.push(brand); changed = true;
    }
  }
  if (!Array.isArray(db.categories)) { db.categories = []; changed = true; }
  for (const cat of seed.categories) {
    if (!db.categories.some((c) => c.id === cat.id || c.slug === cat.slug)) {
      db.categories.push(cat); changed = true;
    }
  }
  for (const prod of seed.products) {
    if (!db.products.some((p) => p.id === prod.id || p.slug === prod.slug)) {
      db.products.push(prod); changed = true;
    }
  }
  // Backfill brandId on pre-existing categories/products (missing only).
  const seedCatBrand = new Map(seed.categories.map((c) => [c.id, c.brandId]));
  const seedCatBrandBySlug = new Map(seed.categories.map((c) => [c.slug, c.brandId]));
  for (const cat of db.categories) {
    if (!cat.brandId) {
      const brandId = seedCatBrand.get(cat.id) || seedCatBrandBySlug.get(cat.slug)
        || (String(cat.id).startsWith('cat-xpro-') ? 'brand-xpro-drs' : null);
      if (brandId && db.brands.some((b) => b.id === brandId)) { cat.brandId = brandId; changed = true; }
    }
  }
  const seedProdBrand = new Map(seed.products.map((p) => [p.id, p.brandId]));
  const seedProdBrandBySlug = new Map(seed.products.map((p) => [p.slug, p.brandId]));
  for (const prod of db.products) {
    if (!prod.brandId) {
      const cat = db.categories.find((c) => c.id === prod.categoryId);
      let brandId = seedProdBrand.get(prod.id) || seedProdBrandBySlug.get(prod.slug)
        || cat?.brandId
        || (prod.brand === 'XPRO-DRS' ? 'brand-xpro-drs' : null)
        || ((prod.audience || 'PERSONAL') === 'PERSONAL' ? 'brand-fulcrum' : null);
      if (brandId && db.brands.some((b) => b.id === brandId)) { prod.brandId = brandId; changed = true; }
    }
    if (prod.brandId && !prod.brand) {
      const brand = db.brands.find((b) => b.id === prod.brandId);
      if (brand) { prod.brand = brand.name; changed = true; }
    }
  }
  if ((db.catalogueVersion || 1) < 2) {
    const placeholder = db.products.find((p) => p.id === 'serum-hexacomplex');
    if (placeholder && placeholder.isActive !== false) {
      placeholder.isActive = false; changed = true;
    }
    const oldCat = db.categories.find((c) => c.id === 'cat-professional-peel');
    if (oldCat && oldCat.isActive !== false) { oldCat.isActive = false; changed = true; }
  }
  if (db.catalogueVersion !== CATALOGUE_VERSION) {
    db.catalogueVersion = CATALOGUE_VERSION; changed = true;
  }
  return changed;
}

// One-time cleanup of a fake default the old dashboard used to show:
// users who never entered a clinic name must have it empty. Only the
// exact old default value is cleared; user-entered values are kept.
const FAKE_DEFAULT_CLINIC = 'Aura Medical Aesthetics';
function cleanupFakeDefaults(db) {
  let changed = false;
  for (const u of db.users || []) {
    if (u.clinicName === FAKE_DEFAULT_CLINIC) { u.clinicName = null; changed = true; }
  }
  return changed;
}

// One-time security/test-data cleanup (24 Dec 2026, Salman: complete
// everything pending). Only unambiguously-labelled test artefacts are
// removed: example/test-domain accounts, exact test names, and leads
// whose own text says TEST / please ignore. Demo/test accounts are
// disabled and their password hashes cleared so no known/default
// credential can sign in. Anything possibly real is kept.
const TEST_EMAIL = /@(example\.(com|org|net)|test\.(com|in|org))$/i;
const TEST_LOCAL = /^(test|qa|demo|sample)([._+-]|$)/i;
const TEST_NAME = /^(test|qa test|test user|demo|demo user|sample user)$/i;
const isTestAccount = (u) => {
  const email = String(u.email || '').toLowerCase();
  return TEST_EMAIL.test(email) || TEST_LOCAL.test(email.split('@')[0] || '')
    || TEST_NAME.test(String(u.fullName || '').trim());
};
const isTestLead = (lead) => {
  const text = [lead.subject, lead.message, lead.requirement, lead.name, lead.fullName, lead.email]
    .filter(Boolean).join(' ');
  return /TEST\s*-\s*QA/i.test(text)
    || (/\btest\b/i.test(text) && /please ignore/i.test(text))
    || TEST_EMAIL.test(String(lead.email || ''))
    || TEST_NAME.test(String(lead.name || lead.fullName || '').trim());
};
function cleanupTestArtefacts(db) {
  if (db.testCleanupV1) return false;
  let changed = false;
  const removedUserIds = new Set();
  for (const u of db.users || []) {
    if (u.email === ADMIN_EMAIL) continue;
    if (isTestAccount(u)) {
      // Disable rather than delete the record shape orders may reference;
      // orders of test accounts are removed below.
      if (u.isActive !== false || u.passwordHash) changed = true;
      u.isActive = false; u.passwordHash = null; u.disabledReason = 'test/demo account cleanup 2026-12-24';
      removedUserIds.add(u.id);
    }
  }
  const beforeOrders = (db.orders || []).length;
  db.orders = (db.orders || []).filter((o) => !removedUserIds.has(o.userId));
  if (db.orders.length !== beforeOrders) changed = true;
  for (const coll of ['enquiries', 'quotes', 'academyApplications', 'channelPartners']) {
    if (!Array.isArray(db[coll])) continue;
    const before = db[coll].length;
    db[coll] = db[coll].filter((lead) => !isTestLead(lead) && !removedUserIds.has(lead.userId));
    if (db[coll].length !== before) changed = true;
  }
  db.testCleanupV1 = now();
  return true;
}

async function loadDb() {
  try {
    const result = await get(DB_PATH, { access: 'private', useCache: false });
    if (result && result.stream) {
      const text = await new Response(result.stream).text();
      const db = JSON.parse(text);
      if (db && Array.isArray(db.products)) {
        const merged = mergeSeedCatalogue(db);
        const cleaned = cleanupFakeDefaults(db);
        const testCleaned = cleanupTestArtefacts(db);
        if (!Array.isArray(db.doctorDocuments)) db.doctorDocuments = [];
        if (!db.settings || typeof db.settings !== 'object') db.settings = { commissionRateBps: 0 };
        if (merged || cleaned || testCleaned) await saveDb(db);
        return db;
      }
    }
  } catch (e) { /* not seeded yet */ }
  const db = freshDb();
  db.catalogueVersion = CATALOGUE_VERSION;
  await saveDb(db);
  return db;
}
async function saveDb(db) {
  await put(DB_PATH, JSON.stringify(db), {
    access: 'private', addRandomSuffix: false, allowOverwrite: true,
    contentType: 'application/json', cacheControlMaxAge: 0,
  });
}

const publicUser = (u) => u && ({
  id: u.id, email: u.email, fullName: formatPersonName(u.fullName), phone: u.phone || null,
  clinicName: (u.clinicName && u.clinicName !== FAKE_DEFAULT_CLINIC) ? u.clinicName : null, role: u.role, isActive: u.isActive !== false,
  doctorVerification: u.doctorVerification || null, createdAt: u.createdAt,
});
const findBrand = (db, ref) => (db.brands || []).find((b) => b.id === ref || b.slug === ref) || null;

// ---------- commissions ----------
// Generated once per paid order when an APPROVED channel partner has
// the delivery PIN in their territory. Rate: partner's own rate, else
// the admin default in db.settings. Both default to 0, so nothing is
// generated (no invented money) until admin configures a rate.
function maybeGenerateCommission(db, order) {
  if (!order || order.paymentStatus !== 'PAID') return null;
  if (!Array.isArray(db.commissions)) db.commissions = [];
  if (db.commissions.some((c) => c.orderId === order.id)) return null;
  const ship = order.shippingSnapshot || {};
  const pinCode = String(ship.pinCode || ship.pincode || ship.postalCode || '').replace(/\D/g, '');
  if (!/^\d{6}$/.test(pinCode)) return null;
  const partner = (db.channelPartners || []).find((p) =>
    p.status === 'APPROVED' && Array.isArray(p.pinCodes) && p.pinCodes.includes(pinCode));
  if (!partner) return null;
  const rateBps = Number(partner.commissionRateBps ?? db.settings?.commissionRateBps ?? 0);
  if (!Number.isFinite(rateBps) || rateBps <= 0 || rateBps > 10000) return null;
  const commission = {
    id: uid('comm'), partnerId: partner.id, userId: partner.userId || null,
    orderId: order.id, pinCode, rateBps: Math.round(rateBps),
    amountPaise: Math.round(order.totalPaise * rateBps / 10000),
    status: 'PENDING', createdAt: now(),
  };
  db.commissions.unshift(commission);
  return commission;
}
const commissionView = (db, c) => {
  const partner = (db.channelPartners || []).find((p) => p.id === c.partnerId);
  const partnerUser = partner?.userId ? db.users.find((u) => u.id === partner.userId) : null;
  const order = db.orders.find((o) => o.id === c.orderId);
  return {
    ...c,
    partner: partner ? {
      id: partner.id, name: partner.name || partner.businessName || '',
      user: partnerUser
        ? { id: partnerUser.id, fullName: formatPersonName(partnerUser.fullName), email: partnerUser.email }
        : { fullName: partner.name || '', email: partner.email || '' },
    } : null,
    order: order ? { id: order.id, orderNumber: order.orderNumber, paymentStatus: order.paymentStatus, totalPaise: order.totalPaise } : null,
  };
};
const partnerView = (db, partner) => partner && ({
  ...partner,
  territories: (partner.pinCodes || []).map((pinCode) => ({ id: `${partner.id}-${pinCode}`, pinCode })),
  commissions: (db.commissions || [])
    .filter((c) => c.partnerId === partner.id || (partner.userId && c.userId === partner.userId))
    .map((c) => commissionView(db, c)),
  agreements: partner.agreements || [],
});
const docMeta = (doc) => doc && ({
  id: doc.id, documentType: doc.documentType, originalName: doc.originalName,
  contentType: doc.contentType, sizeBytes: doc.sizeBytes, uploadedAt: doc.uploadedAt,
});
// Salman, 1 Jan 2027: professional prices are not shown publicly.
// Public product views strip pricePaise for professional products;
// admin/staff views keep it so admin can still see and edit prices.
const withCategory = (db, p, viewer = null) => {
  const brandInfo = findBrand(db, p.brandId);
  return {
    ...p,
    category: db.categories.find((c) => c.id === p.categoryId) || null,
    brandId: p.brandId || brandInfo?.id || null,
    brandName: brandInfo?.name || p.brand || null,
    brand: brandInfo?.name || p.brand || null,
    brandInfo,
    ...(((p.audience || 'PERSONAL') === 'PROFESSIONAL'
      && !['ADMIN', 'STAFF'].includes(viewer?.role))
      ? { pricePaise: null, priceHidden: true } : {}),
  };
};
// Professional products are visible and purchasable by everyone (Salman,
// 23 Dec 2026): doctor-specific items carry a not-recommended notice in
// the UI, but there is no verification/licence gate on viewing or buying.

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const routed = url.searchParams.get('path');
  const parts = (routed !== null ? routed : url.pathname.replace(/^\/api\/?/, ''))
    .split('/').filter(Boolean).map((s) => decodeURIComponent(s));
  const method = req.method;
  const send = (status, data) => res.status(status).json(
    status < 400 ? { success: true, data } : { success: false, message: data });
  const body = typeof req.body === 'string'
    ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })()
    : (req.body || {});

  try {
    // Public media proxy for the private Blob store. Serves product
    // photos and videos; forwards Range requests so video seeking
    // works, and streams instead of buffering whole videos in memory.
    if ((method === 'GET' || method === 'HEAD') && parts[0] === 'product-images') {
      const pathname = parts.slice(1).join('/');
      if (!/^product-(images|media)\/[A-Za-z0-9._-]+$/.test(pathname)) return send(404, 'Media not found.');
      const range = req.headers.range;
      const result = await get(pathname, {
        access: 'private',
        ...(range ? { headers: { Range: range } } : {}),
      }).catch(() => null);
      if (!result || !result.stream) return send(404, 'Media not found.');
      const contentRange = result.headers?.get?.('content-range');
      const contentLength = result.headers?.get?.('content-length');
      res.setHeader('Content-Type', result.blob?.contentType || 'application/octet-stream');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Accept-Ranges', 'bytes');
      if (contentLength) res.setHeader('Content-Length', contentLength);
      if (range && contentRange) {
        res.setHeader('Content-Range', contentRange);
        res.statusCode = 206;
      } else {
        res.statusCode = 200;
        if (!contentLength && result.blob?.size) res.setHeader('Content-Length', String(result.blob.size));
      }
      if (method === 'HEAD') return res.end();
      const reader = result.stream.getReader();
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(Buffer.from(value));
        }
      } catch (e) { /* client went away mid-stream */ }
      return res.end();
    }
    if (!JWT_SECRET) return send(500, 'Backend is not configured: JWT_SECRET missing.');
    const db = await loadDb();
    let dirty = false;
    const authData = verifyToken((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
    const user = authData ? db.users.find((u) => u.id === authData.sub && u.isActive !== false) : null;
    const requireUser = () => { if (!user) { send(401, 'Unauthorized: please sign in.'); return false; } return true; };
    const requireAdmin = () => {
      if (!user) { send(401, 'Unauthorized: please sign in.'); return false; }
      if (!['ADMIN', 'STAFF'].includes(user.role)) { send(403, 'Forbidden: admin access required.'); return false; }
      return true;
    };
    const finish = async (status, data) => { if (dirty) await saveDb(db); return send(status, data); };

    // ---------- health ----------
    if (parts[0] === 'health') return send(200, { status: 'UP', products: db.products.length, seededAt: db.seededAt,
      emailOtpConfigured: emailProviderConfigured(),
      brevoKeySet: Boolean(process.env.BREVO_API_KEY),
      emailFromSet: Boolean(String(process.env.EMAIL_FROM || '').trim()),
      emailFromValid: Boolean(parseEmailFrom()),
      paymentsConfigured: paymentConfigured(),
      razorpayMode: !process.env.RAZORPAY_KEY_ID ? null
        : process.env.RAZORPAY_KEY_ID.startsWith('rzp_live_') ? 'live'
        : process.env.RAZORPAY_KEY_ID.startsWith('rzp_test_') ? 'test' : 'unknown' });

    // ---------- auth ----------
    if (parts[0] === 'auth' && parts[1] === 'register' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      if (!email || !body.password || String(body.password).length < 6) return send(400, 'Email and a password of at least 6 characters are required.');
      if (db.users.some((u) => u.email === email)) return send(409, 'An account with this email already exists.');
      const regPhone = body.phone ? normalizePhone(body.phone) : null;
      if (body.phone && !regPhone) return send(400, 'Please enter a valid 10-digit Indian mobile number.');
      if (regPhone && db.users.some((u) => normalizePhone(u.phone) === regPhone)) {
        return send(409, 'An account with this phone number already exists. Please sign in with email OTP.');
      }
      const newUser = {
        id: uid('usr'), email, passwordHash: hashPassword(body.password),
        fullName: formatPersonName(body.fullName) || email.split('@')[0], phone: regPhone,
        clinicName: null, role: 'CUSTOMER', isActive: true, createdAt: now(),
      };
      db.users.push(newUser); dirty = true;
      return finish(201, { token: signToken(newUser), user: publicUser(newUser), role: newUser.role });
    }
    if (parts[0] === 'auth' && parts[1] === 'login' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      let account = db.users.find((u) => u.email === email);
      // Admin account is controlled by Vercel env: ADMIN_EMAIL +
      // ADMIN_PASSWORD. Logging in with the env password creates the
      // admin account; changing ADMIN_PASSWORD in Vercel settings
      // resets the admin password (owner-only access).
      if (email === ADMIN_EMAIL && ADMIN_PASSWORD && body.password === ADMIN_PASSWORD) {
        if (!account) {
          account = {
            id: uid('usr'), email, passwordHash: hashPassword(ADMIN_PASSWORD),
            fullName: 'Fulcrum Admin', role: 'ADMIN', isActive: true, createdAt: now(),
          };
          db.users.push(account);
        } else {
          account.role = 'ADMIN'; account.isActive = true;
          account.passwordHash = hashPassword(ADMIN_PASSWORD);
        }
        dirty = true;
        return finish(200, { token: signToken(account), user: publicUser(account), role: account.role });
      }
      if (!account || !verifyPassword(body.password || '', account.passwordHash)) {
        return send(401, 'Unauthorized: please check your email and password.');
      }
      if (account.isActive === false) return send(403, 'This account has been suspended.');
      return finish(200, { token: signToken(account), user: publicUser(account), role: account.role });
    }
    // ---------- email OTP auth (primary) ----------
    if (parts[0] === 'auth' && parts[1] === 'email-otp' && parts[2] === 'request' && method === 'POST') {
      const email = normalizeEmail(body.email);
      if (!email) return send(400, 'Please enter a valid email address.');
      const testMode = process.env.OTP_TEST_MODE === '1';
      if (!testMode && !emailProviderConfigured()) {
        return res.status(503).json({ success: false, code: 'EMAIL_OTP_NOT_CONFIGURED',
          message: 'Email OTP is being set up. Please use the password option for now.' });
      }
      if (!Array.isArray(db.emailOtpChallenges)) db.emailOtpChallenges = [];
      const t = Date.now();
      // Prune records with no request in the last hour; requestTimes is
      // kept on the record so the hourly cap survives OTP consumption.
      db.emailOtpChallenges = db.emailOtpChallenges.filter(
        (c) => (c.requestTimes || []).some((ts) => t - ts < 60 * 60 * 1000));
      const existing = db.emailOtpChallenges.find((c) => c.email === email);
      const requestTimes = (existing?.requestTimes || []).filter((ts) => t - ts < 60 * 60 * 1000);
      const latest = requestTimes[requestTimes.length - 1];
      if (latest && t - latest < OTP_RESEND_COOLDOWN_MS) {
        return res.status(429).json({ success: false, code: 'OTP_COOLDOWN',
          message: 'Please wait a few seconds before requesting another OTP.',
          retryAfterSeconds: Math.ceil((OTP_RESEND_COOLDOWN_MS - (t - latest)) / 1000) });
      }
      if (requestTimes.length >= OTP_MAX_PER_HOUR) {
        return res.status(429).json({ success: false, code: 'OTP_RATE_LIMITED',
          message: 'Too many OTP requests for this email. Please try again later.' });
      }
      const otp = String(crypto.randomInt(100000, 1000000));
      if (!testMode) {
        try { await sendOtpEmail(email, otp); }
        catch (e) {
          console.error('Email OTP send error', e.message);
          return res.status(502).json({ success: false, code: 'EMAIL_OTP_SEND_FAILED',
            message: 'Could not send the OTP right now. Please try again or use the password option.' });
        }
      }
      const challenge = {
        email, hash: emailOtpHash(email, otp), attempts: 0,
        sentAt: t, expiresAt: t + OTP_TTL_MS,
        requestTimes: [...requestTimes, t],
      };
      db.emailOtpChallenges = db.emailOtpChallenges.filter((c) => c.email !== email);
      db.emailOtpChallenges.push(challenge);
      dirty = true;
      // Generic response: never reveals whether an account exists.
      return finish(200, {
        sent: true,
        message: 'If this email can receive mail, a verification code has been sent.',
        expiresInSeconds: OTP_TTL_MS / 1000,
        ...(testMode ? { testOtp: otp } : {}),
      });
    }
    if (parts[0] === 'auth' && parts[1] === 'email-otp' && parts[2] === 'verify' && method === 'POST') {
      const email = normalizeEmail(body.email);
      const otp = String(body.otp || '').trim();
      if (!email) return send(400, 'Please enter a valid email address.');
      if (!/^\d{6}$/.test(otp)) return send(400, 'Please enter the 6-digit OTP.');
      if (!Array.isArray(db.emailOtpChallenges)) db.emailOtpChallenges = [];
      const challenge = db.emailOtpChallenges.find((c) => c.email === email);
      if (!challenge || !challenge.hash || challenge.expiresAt < Date.now()) {
        if (challenge) { challenge.hash = null; challenge.expiresAt = 0; await saveDb(db); }
        return res.status(400).json({ success: false, code: 'OTP_EXPIRED',
          message: 'This OTP has expired. Please request a new one.' });
      }
      if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
        challenge.hash = null; challenge.expiresAt = 0;
        await saveDb(db);
        return res.status(429).json({ success: false, code: 'OTP_ATTEMPTS_EXCEEDED',
          message: 'Too many incorrect attempts. Please request a new OTP.' });
      }
      const ok = crypto.timingSafeEqual(
        Buffer.from(emailOtpHash(email, otp)), Buffer.from(challenge.hash));
      if (!ok) {
        challenge.attempts += 1;
        await saveDb(db);
        return res.status(401).json({ success: false, code: 'OTP_INVALID',
          message: 'Incorrect OTP. Please check and try again.' });
      }
      let account = db.users.find((u) => u.email === email);
      const fullName = formatPersonName(body.fullName);
      if (!account && fullName.length < 2) {
        // OTP is correct but not consumed yet: UI asks for the name,
        // then resubmits the same OTP to create the account.
        return res.status(422).json({ success: false, code: 'NAME_REQUIRED',
          message: 'Please enter your name to create your account.' });
      }
      challenge.hash = null; challenge.expiresAt = 0; // consume (single use)
      let created = false;
      if (!account) {
        account = {
          id: uid('usr'), email, passwordHash: null, fullName, phone: null,
          clinicName: null, role: 'CUSTOMER', isActive: true, createdAt: now(),
        };
        db.users.push(account); created = true;
      } else if (account.isActive === false) {
        await saveDb(db);
        return send(403, 'This account has been suspended.');
      }
      // Existing password users keep their password and account as-is;
      // OTP sign-in is simply another way into the same account.
      dirty = true;
      return finish(created ? 201 : 200,
        { token: signToken(account), user: publicUser(account), role: account.role, created });
    }
    // ---------- phone OTP auth (dormant: not offered in UI) ----------
    if (parts[0] === 'auth' && parts[1] === 'otp' && parts[2] === 'request' && method === 'POST') {
      const phone = normalizePhone(body.phone);
      if (!phone) return send(400, 'Please enter a valid 10-digit Indian mobile number.');
      const testMode = process.env.OTP_TEST_MODE === '1';
      if (!testMode && !otpProviderConfigured()) {
        return res.status(503).json({ success: false, code: 'OTP_NOT_CONFIGURED',
          message: 'OTP service is not configured yet. Please sign in with email and password.' });
      }
      if (!Array.isArray(db.otpChallenges)) db.otpChallenges = [];
      const t = Date.now();
      db.otpChallenges = db.otpChallenges.filter((c) => c.expiresAt > t - 60 * 60 * 1000);
      const mine = db.otpChallenges.filter((c) => c.phone === phone);
      const latest = mine[mine.length - 1];
      if (latest && t - latest.sentAt < OTP_RESEND_COOLDOWN_MS) {
        return res.status(429).json({ success: false, code: 'OTP_COOLDOWN',
          message: 'Please wait a few seconds before requesting another OTP.',
          retryAfterSeconds: Math.ceil((OTP_RESEND_COOLDOWN_MS - (t - latest.sentAt)) / 1000) });
      }
      if (mine.filter((c) => t - c.sentAt < 60 * 60 * 1000).length >= OTP_MAX_PER_HOUR) {
        return res.status(429).json({ success: false, code: 'OTP_RATE_LIMITED',
          message: 'Too many OTP requests for this number. Please try again later.' });
      }
      const otp = String(crypto.randomInt(100000, 1000000));
      if (!testMode) {
        try { await sendOtpSms(phone, otp); }
        catch (e) {
          console.error('OTP send error', e.message);
          return res.status(502).json({ success: false, code: 'OTP_SEND_FAILED',
            message: 'Could not send the OTP right now. Please try again or use email sign in.' });
        }
      }
      db.otpChallenges = db.otpChallenges.filter((c) => c.phone !== phone);
      db.otpChallenges.push({
        phone, hash: otpHash(phone, otp), attempts: 0,
        sentAt: t, expiresAt: t + OTP_TTL_MS,
      });
      dirty = true;
      return finish(200, {
        sent: true, phone, expiresInSeconds: OTP_TTL_MS / 1000,
        ...(testMode ? { testOtp: otp } : {}),
      });
    }
    if (parts[0] === 'auth' && parts[1] === 'otp' && parts[2] === 'verify' && method === 'POST') {
      const phone = normalizePhone(body.phone);
      const otp = String(body.otp || '').trim();
      if (!phone) return send(400, 'Please enter a valid 10-digit Indian mobile number.');
      if (!/^\d{6}$/.test(otp)) return send(400, 'Please enter the 6-digit OTP.');
      if (!Array.isArray(db.otpChallenges)) db.otpChallenges = [];
      const challenge = db.otpChallenges.find((c) => c.phone === phone);
      if (!challenge || challenge.expiresAt < Date.now()) {
        db.otpChallenges = db.otpChallenges.filter((c) => c.phone !== phone);
        await saveDb(db);
        return res.status(400).json({ success: false, code: 'OTP_EXPIRED',
          message: 'This OTP has expired. Please request a new one.' });
      }
      if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
        db.otpChallenges = db.otpChallenges.filter((c) => c.phone !== phone);
        await saveDb(db);
        return res.status(429).json({ success: false, code: 'OTP_ATTEMPTS_EXCEEDED',
          message: 'Too many incorrect attempts. Please request a new OTP.' });
      }
      const ok = crypto.timingSafeEqual(
        Buffer.from(otpHash(phone, otp)), Buffer.from(challenge.hash));
      if (!ok) {
        challenge.attempts += 1;
        await saveDb(db);
        return res.status(401).json({ success: false, code: 'OTP_INVALID',
          message: 'Incorrect OTP. Please check and try again.' });
      }
      let account = db.users.find((u) => normalizePhone(u.phone) === phone);
      const fullName = formatPersonName(body.fullName);
      if (!account && fullName.length < 2) {
        // OTP is correct but not consumed yet: UI asks for the name,
        // then resubmits the same OTP to create the account.
        return res.status(422).json({ success: false, code: 'NAME_REQUIRED',
          message: 'Please enter your name to create your account.' });
      }
      db.otpChallenges = db.otpChallenges.filter((c) => c.phone !== phone);
      let created = false;
      if (!account) {
        account = {
          id: uid('usr'), email: null, passwordHash: null, fullName, phone,
          clinicName: null, role: 'CUSTOMER', isActive: true, createdAt: now(),
        };
        db.users.push(account); created = true;
      } else {
        if (account.isActive === false) return send(403, 'This account has been suspended.');
        if (!account.phone) account.phone = phone;
        else account.phone = phone; // store normalised form
      }
      dirty = true;
      return finish(created ? 201 : 200,
        { token: signToken(account), user: publicUser(account), role: account.role, created });
    }
    if (parts[0] === 'auth' && parts[1] === 'profile') {
      if (!requireUser()) return;
      if (method === 'PUT') {
        if (body.fullName !== undefined) user.fullName = formatPersonName(body.fullName) || user.fullName;
        if (body.clinicName !== undefined) {
          const clinic = String(body.clinicName || '').trim();
          user.clinicName = (clinic && clinic !== FAKE_DEFAULT_CLINIC) ? clinic : null;
        }
        if (body.phone !== undefined) user.phone = body.phone ? (normalizePhone(body.phone) || user.phone) : null;
        dirty = true; return finish(200, publicUser(user));
      }
      return send(200, publicUser(user));
    }
    if (parts[0] === 'auth' && parts[1] === 'change-password' && method === 'PUT') {
      if (!requireUser()) return;
      if (user.passwordHash && !verifyPassword(body.currentPassword || '', user.passwordHash)) return send(401, 'Current password is incorrect.');
      if (!body.newPassword || String(body.newPassword).length < 6) return send(400, 'New password must be at least 6 characters.');
      user.passwordHash = hashPassword(body.newPassword); dirty = true;
      return finish(200, { message: 'Password updated.' });
    }


    // ---------- brands (Brand -> Series/Category -> Products) ----------
    if (parts[0] === 'brands') {
      const sortedBrands = () => [...(db.brands || [])].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      if (method === 'GET' && !parts[1]) {
        const audience = url.searchParams.get('audience');
        const includeInactive = url.searchParams.get('includeInactive') === '1';
        let rows = sortedBrands();
        if (!includeInactive) rows = rows.filter((b) => b.isActive !== false);
        if (audience) rows = rows.filter((b) => b.audience === audience || b.audience === 'BOTH');
        return send(200, rows);
      }
      if (method === 'GET') {
        const brand = findBrand(db, parts[1]);
        return brand ? send(200, brand) : send(404, 'Brand not found.');
      }
      if (!requireAdmin()) return;
      const cleanBrand = (input, base = {}) => {
        const name = String(input.name ?? base.name ?? '').trim();
        const audience = ['PROFESSIONAL', 'PERSONAL', 'BOTH'].includes(input.audience) ? input.audience : (base.audience || 'BOTH');
        const hex = (v, fallback) => (/^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v) : fallback);
        const themeIn = input.theme || {};
        const themeBase = base.theme || {};
        return {
          name,
          slug: slugify(input.slug || base.slug || name),
          tagline: String(input.tagline ?? base.tagline ?? ''),
          audience,
          theme: {
            primary: hex(input.primaryColor ?? themeIn.primary, themeBase.primary || '#111111'),
            accent: hex(input.accentColor ?? themeIn.accent, themeBase.accent || '#D90429'),
          },
          logoText: String(input.logoText ?? base.logoText ?? name),
          logoUrl: (() => {
            const raw = String(input.logoUrl ?? base.logoUrl ?? '').trim();
            return /^https:\/\//i.test(raw) || raw.startsWith('/') ? raw : '';
          })(),
          wordmark: {
            style: String(input.wordmark?.style ?? base.wordmark?.style ?? 'text'),
            subtext: String(input.wordmarkSubtext ?? input.wordmark?.subtext ?? base.wordmark?.subtext ?? ''),
          },
          sortOrder: Number(input.sortOrder ?? base.sortOrder ?? 100) || 0,
          isActive: input.isActive !== undefined ? input.isActive !== false : base.isActive !== false,
        };
      };
      if (method === 'POST' && !parts[1]) {
        const data = cleanBrand(body);
        if (data.name.length < 2) return send(400, 'Brand name is required.');
        if (!data.slug) return send(400, 'Brand slug is required.');
        if ((db.brands || []).some((b) => b.slug === data.slug)) return send(409, 'A brand with this slug already exists.');
        const brand = { id: uid('brand'), ...data, createdAt: now(), updatedAt: now() };
        db.brands.push(brand); dirty = true; return finish(201, brand);
      }
      const brand = findBrand(db, parts[1]);
      if (!brand) return send(404, 'Brand not found.');
      if (method === 'PUT') {
        const data = cleanBrand(body, brand);
        if (data.name.length < 2) return send(400, 'Brand name is required.');
        if ((db.brands || []).some((b) => b.id !== brand.id && b.slug === data.slug)) return send(409, 'A brand with this slug already exists.');
        Object.assign(brand, data, { id: brand.id, updatedAt: now() });
        // Keep the legacy brand-name string on products in sync.
        db.products.forEach((prod) => { if (prod.brandId === brand.id) prod.brand = brand.name; });
        dirty = true; return finish(200, brand);
      }
      if (method === 'DELETE') { brand.isActive = false; brand.updatedAt = now(); dirty = true; return finish(200, brand); }
    }

    // ---------- categories ----------
    if (parts[0] === 'categories') {
      if (method === 'GET' && !parts[1]) {
        let rows = db.categories.filter((c) => c.isActive !== false);
        const brandRef = url.searchParams.get('brand');
        if (brandRef) {
          const brand = findBrand(db, brandRef);
          rows = brand ? rows.filter((c) => c.brandId === brand.id) : [];
        }
        return send(200, rows);
      }
      if (method === 'GET') {
        const cat = db.categories.find((c) => c.slug === parts[1] || c.id === parts[1]);
        return cat ? send(200, cat) : send(404, 'Category not found.');
      }
      if (!requireAdmin()) return;
      if (method === 'POST') {
        const catBrand = body.brandId ? findBrand(db, body.brandId) : null;
        if (body.brandId && !catBrand) return send(400, 'Brand not found.');
        const cat = { id: uid('cat'), slug: body.slug || slugify(body.name), name: body.name, brandId: catBrand?.id || null, description: body.description || '', sortOrder: body.sortOrder || 0, isActive: body.isActive !== false };
        db.categories.push(cat); dirty = true; return finish(201, cat);
      }
      const cat = db.categories.find((c) => c.id === parts[1]);
      if (!cat) return send(404, 'Category not found.');
      if (method === 'PUT') { Object.assign(cat, body, { id: cat.id }); dirty = true; return finish(200, cat); }
      if (method === 'DELETE') { cat.isActive = false; dirty = true; return finish(200, cat); }
    }

    // ---------- products ----------
    if (parts[0] === 'products') {
      if (method === 'GET' && !parts[1]) {
        const page = Math.max(1, Number(url.searchParams.get('page') || 1));
        const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') || 50)));
        let rows = db.products.filter((p) => p.isActive !== false);
        const brandRef = url.searchParams.get('brand');
        if (brandRef) {
          const brand = findBrand(db, brandRef);
          rows = brand ? rows.filter((p) => p.brandId === brand.id) : [];
        }
        const audienceRef = url.searchParams.get('audience');
        if (audienceRef) rows = rows.filter((p) => (p.audience || 'PERSONAL') === audienceRef);
        const categoryRef = url.searchParams.get('category');
        if (categoryRef) {
          const cat = db.categories.find((c) => c.id === categoryRef || c.slug === categoryRef);
          rows = cat ? rows.filter((p) => p.categoryId === cat.id) : [];
        }
        const total = rows.length;
        rows = rows.slice((page - 1) * limit, page * limit).map((p) => withCategory(db, p, user));
        return send(200, { items: rows, pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } });
      }
      if (method === 'GET' && parts[1] === 'slug') {
        const p = db.products.find((x) => x.slug === parts[2] && x.isActive !== false);
        if (!p) return send(404, 'Product not found.');
        return send(200, withCategory(db, p, user));
      }
      if (method === 'GET') {
        const p = db.products.find((x) => (x.id === parts[1] || x.slug === parts[1]) && x.isActive !== false);
        if (!p) return send(404, 'Product not found.');
        return send(200, withCategory(db, p, user));
      }
      if (!requireAdmin()) return;
      if (method === 'POST' && !parts[1]) {
        const prodBrand = body.brandId ? findBrand(db, body.brandId) : null;
        if (body.brandId && !prodBrand) return send(400, 'Brand not found.');
        const p = {
          id: uid('prod'), slug: body.slug || uid('product'), name: body.name,
          description: body.description || '', categoryId: body.categoryId,
          brandId: prodBrand?.id || null, brand: prodBrand?.name || body.brand || null,
          code: body.code || null, series: body.series || null,
          accentColor: body.accentColor || prodBrand?.theme?.accent || null,
          form: body.form || null, keyBenefits: body.keyBenefits || [],
          pricePaise: Number(body.pricePaise || 0), stock: Number(body.stock || 0),
          size: body.size || null,
          audience: body.audience || (prodBrand && prodBrand.audience !== 'BOTH' ? prodBrand.audience : 'PERSONAL'),
          isFeatured: Boolean(body.isFeatured), isActive: body.isActive !== false,
          activeIngredients: body.activeIngredients || [], skinTypes: body.skinTypes || [],
          usageInstructions: body.usageInstructions || '',
          images: body.imageUrl ? [{ id: uid('img'), url: body.imageUrl, altText: body.name, mediaType: mediaTypeOf({ url: body.imageUrl }), sortOrder: 0 }] : [],
          createdAt: now(), updatedAt: now(),
        };
        db.products.unshift(p); dirty = true; return finish(201, withCategory(db, p));
      }
      const p = db.products.find((x) => x.id === parts[1] || x.slug === parts[1]);
      if (!p) return send(404, 'Product not found.');
      if (method === 'PUT' && !parts[2]) {
        for (const k of ['name', 'slug', 'description', 'categoryId', 'size', 'audience', 'isFeatured', 'isActive', 'activeIngredients', 'skinTypes', 'usageInstructions', 'brand', 'code', 'series', 'accentColor', 'form', 'keyBenefits']) {
          if (body[k] !== undefined) p[k] = body[k];
        }
        if (body.brandId !== undefined) {
          const nextBrand = body.brandId ? findBrand(db, body.brandId) : null;
          if (body.brandId && !nextBrand) return send(400, 'Brand not found.');
          p.brandId = nextBrand?.id || null;
          p.brand = nextBrand?.name || null;
        }
        if (body.pricePaise !== undefined) p.pricePaise = Math.max(0, Math.round(Number(body.pricePaise)));
        if (body.price !== undefined) p.pricePaise = Math.max(0, Math.round(Number(body.price) * 100));
        if (body.stock !== undefined) p.stock = Math.max(0, Math.round(Number(body.stock)));
        if (body.imageUrl) p.images = normaliseMedia([{ id: uid('img'), url: body.imageUrl, altText: p.name, mediaType: mediaTypeOf({ url: body.imageUrl }) }, ...(p.images || []).slice(1)]);
        p.updatedAt = now(); dirty = true;
        return finish(200, withCategory(db, p));
      }
      if (method === 'POST' && parts[2] === 'stock' && parts[3] === 'adjust') {
        p.stock = Math.max(0, Number(p.stock || 0) + Math.round(Number(body.delta || 0)));
        p.updatedAt = now(); dirty = true;
        return finish(200, withCategory(db, p));
      }
      if (method === 'GET' && parts[2] === 'stock') return send(200, { productId: p.id, stock: p.stock });
      if (method === 'POST' && parts[2] === 'images') {
        // Add product photos/videos. Three ways in, all APPEND by
        // default (existing media is kept; replace only when the
        // caller explicitly sends replace: true):
        //  1. media: [{ pathname, contentType }] — files already
        //     uploaded directly to Blob via /api/admin/blob-upload
        //     (videos and large photos).
        //  2. images: [{ dataBase64, contentType }] — small photos
        //     compressed in the browser.
        //  3. imageUrl / imageUrls — external links (photo or video).
        const urls = (Array.isArray(body.imageUrls) ? body.imageUrls
          : (body.imageUrl ? [body.imageUrl] : []))
          .filter((u) => typeof u === 'string' && u.trim());
        const files = Array.isArray(body.images) ? body.images : [];
        const registered = Array.isArray(body.media) ? body.media : [];
        if (!urls.length && !files.length && !registered.length) {
          // A non-empty request whose body did not parse means the
          // payload was too large — say so instead of blaming the file
          // picker (this exact confusion hid the real bug on 24 Dec).
          const contentLength = Number(req.headers['content-length'] || 0);
          if (contentLength > 0) return send(413, 'That file is too large to upload this way. Please try again — videos and large photos upload directly.');
          return send(400, 'Choose at least one photo or video, or provide a media URL.');
        }
        const existing = body.replace === true ? [] : normaliseMedia(p.images);
        const incoming = urls.length + files.length + registered.length;
        if (existing.length + incoming > MAX_PRODUCT_MEDIA) {
          return send(400, `A product can have up to ${MAX_PRODUCT_MEDIA} photos and videos. It already has ${existing.length}; please remove some first.`);
        }
        const added = [];
        for (const item of registered) {
          const pathname = String(item?.pathname || '');
          const type = String(item?.contentType || '').toLowerCase();
          if (!/^product-media\/[A-Za-z0-9._-]+$/.test(pathname)) {
            return send(400, 'That uploaded file could not be registered. Please upload it again.');
          }
          if (!IMAGE_TYPES[type] && !VIDEO_TYPES[type]) {
            return send(400, 'Only photos (JPEG, PNG, WebP, GIF) and videos (MP4, WebM, MOV) are allowed.');
          }
          added.push(mediaEntry(`/api/product-images/${pathname}`, p.name,
            VIDEO_TYPES[type] ? 'video' : 'image', type));
        }
        const magicOk = (buf, type) => (
          (type === 'image/jpeg' && buf[0] === 0xff && buf[1] === 0xd8) ||
          (type === 'image/png' && buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) ||
          (type === 'image/webp' && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') ||
          (type === 'image/gif' && buf.subarray(0, 3).toString() === 'GIF'));
        for (let i = 0; i < files.length; i += 1) {
          const f = files[i] || {};
          const type = String(f.contentType || '').toLowerCase();
          if (!IMAGE_TYPES[type]) return send(400, 'Only JPEG, PNG, WebP or GIF photos can be sent this way. Videos upload directly.');
          const buf = Buffer.from(String(f.dataBase64 || ''), 'base64');
          if (!buf.length) return send(400, 'One of the selected photos is empty.');
          if (buf.length > 4 * 1024 * 1024) return send(400, 'That photo is still too large after compression. Please choose a smaller photo.');
          if (!magicOk(buf, type)) return send(400, 'One of the selected files is not a valid photo.');
          const pathname = `product-media/${slugify(p.slug || p.id)}-${Date.now()}-${i}-${crypto.randomBytes(4).toString('hex')}.${IMAGE_TYPES[type]}`;
          await put(pathname, buf, { access: 'private', addRandomSuffix: false, contentType: type, cacheControlMaxAge: 31536000 });
          added.push(mediaEntry(`/api/product-images/${pathname}`, p.name, 'image', type));
        }
        for (const u of urls) {
          added.push(mediaEntry(u.trim(), p.name, mediaTypeOf({ url: u })));
        }
        p.images = normaliseMedia([...existing, ...added]);
        p.updatedAt = now(); dirty = true; return finish(200, withCategory(db, p));
      }
      if (method === 'PUT' && parts[2] === 'images' && parts[3] === 'order') {
        // Reorder gallery / make one item main (first). Body:
        // { order: [mediaId, ...] } — must list every current item.
        const current = normaliseMedia(p.images);
        const order = Array.isArray(body.order) ? body.order.map(String) : [];
        const byId = new Map(current.map((m) => [String(m.id), m]));
        if (order.length !== current.length || order.some((id) => !byId.has(id))
          || new Set(order).size !== order.length) {
          return send(400, 'The new order must include every current photo and video exactly once.');
        }
        p.images = normaliseMedia(order.map((id) => byId.get(id)));
        p.updatedAt = now(); dirty = true; return finish(200, withCategory(db, p));
      }
      if (method === 'DELETE' && parts[2] === 'images') {
        const current = normaliseMedia(p.images);
        if (!current.some((i) => String(i.id) === String(parts[3]))) {
          return send(404, 'That photo or video is no longer on this product.');
        }
        p.images = normaliseMedia(current.filter((i) => String(i.id) !== String(parts[3])));
        p.updatedAt = now(); dirty = true;
        return finish(200, withCategory(db, p));
      }
    }

    // ---------- technologies ----------
    if (parts[0] === 'technologies') {
      if (method === 'GET' && !parts[1]) return send(200, db.technologies);
      if (method === 'GET') {
        const t = db.technologies.find((x) => x.id === parts[1] || x.slug === parts[1]);
        return t ? send(200, t) : send(404, 'Technology not found.');
      }
      if (!requireAdmin()) return;
      if (method === 'POST') { const t = { id: uid('tech'), ...body }; db.technologies.push(t); dirty = true; return finish(201, t); }
      const t = db.technologies.find((x) => x.id === parts[1] || x.slug === parts[1]);
      if (!t) return send(404, 'Technology not found.');
      Object.assign(t, body, { id: t.id }); dirty = true; return finish(200, t);
    }

    // ---------- leads (guest) ----------
    const leadCollections = { enquiries: 'enquiries', quotes: 'quotes' };
    if (method === 'POST' && leadCollections[parts[0]]) {
      const lead = { id: uid('lead'), ...body, status: 'NEW', createdAt: now() };
      if (lead.fullName) lead.fullName = formatPersonName(lead.fullName);
      if (lead.name) lead.name = formatPersonName(lead.name);
      if (lead.contactName) lead.contactName = formatPersonName(lead.contactName);
      db[leadCollections[parts[0]]].unshift(lead); dirty = true;
      const isQuote = parts[0] === 'quotes';
      await notifyByEmail(NOTIFY_EMAIL(),
        isQuote ? 'New B2B quote request - Fulcrum Cosmotech' : 'New contact enquiry - Fulcrum Cosmotech',
        isQuote ? 'New B2B quote request' : 'New contact enquiry',
        leadLines(lead, [['fullName', 'Name'], ['name', 'Name'], ['phone', 'Phone'], ['email', 'Email'],
          ['city', 'City'], ['state', 'State'], ['requirement', 'Requirement'],
          ['interestedDevice', 'Interested in'], ['subject', 'Subject'], ['message', 'Message']]));
      return finish(201, lead);
    }
    if (method === 'POST' && parts[0] === 'academy' && parts[1] === 'applications') {
      const app = { id: uid('academy'), ...body, status: 'NEW', createdAt: now() };
      if (app.fullName) app.fullName = formatPersonName(app.fullName);
      db.academyApplications.unshift(app); dirty = true;
      await notifyByEmail(NOTIFY_EMAIL(), 'New academy application - Fulcrum Cosmotech',
        'New academy application',
        leadLines(app, [['fullName', 'Name'], ['email', 'Email'], ['phone', 'Phone'],
          ['qualification', 'Qualification'], ['courseTitle', 'Course'], ['city', 'City']]));
      return finish(201, app);
    }

    // ---------- wishlist (per account; guests keep a local copy) ----------
    if (parts[0] === 'wishlist') {
      if (!requireUser()) return;
      if (!Array.isArray(user.wishlistIds)) user.wishlistIds = [];
      const wishlistView = () => user.wishlistIds
        .map((id) => db.products.find((p) => p.id === id && p.isActive !== false))
        .filter(Boolean)
        .map((p) => withCategory(db, p, user));
      if (method === 'GET') return send(200, wishlistView());
      if (method === 'PUT' && !parts[1]) {
        const ids = Array.isArray(body.productIds) ? body.productIds : [];
        user.wishlistIds = [...new Set(ids)]
          .map((id) => db.products.find((p) => p.id === id || p.slug === id)?.id)
          .filter(Boolean);
        dirty = true; return finish(200, wishlistView());
      }
      if (method === 'POST' && parts[1] === 'items') {
        const p = db.products.find((x) => x.id === body.productId || x.slug === body.productId);
        if (!p) return send(404, 'Product not found.');
        if (!user.wishlistIds.includes(p.id)) user.wishlistIds.push(p.id);
        dirty = true; return finish(201, wishlistView());
      }
      if (method === 'DELETE' && parts[1] === 'items') {
        user.wishlistIds = user.wishlistIds.filter((id) => id !== parts[2]);
        dirty = true; return finish(200, wishlistView());
      }
      return send(404, 'Not found.');
    }

    // Public: lets checkout UI know whether online payment is live.
    if (parts[0] === 'payments' && parts[1] === 'config' && method === 'GET') {
      return send(200, { paymentConfigured: paymentConfigured() });
    }

    // ---------- cart / addresses / orders ----------
    if (parts[0] === 'cart' || parts[0] === 'addresses' || parts[0] === 'orders' || parts[0] === 'payments') {
      if (!requireUser()) return;
      const cart = db.carts[user.id] || (db.carts[user.id] = { items: [] });
      // Cart lines are product + size (15/30/50 mL). Legacy lines
      // without sizeMl are 50 mL. Prices/discount computed here only.
      const cartLineView = (i) => {
        const prod = db.products.find((x) => x.id === i.productId);
        const sizeMl = normalizeSizeMl(i.sizeMl);
        return {
          ...i, sizeMl, size: sizeLabel(sizeMl),
          product: prod ? withCategory(db, prod, user) : null,
          unitPricePaise: prod ? sizePricePaise(prod.pricePaise, sizeMl) : 0,
        };
      };
      const cartView = () => {
        const items = cart.items.map(cartLineView);
        const totals = bundleTotalsPaise(items);
        return { items, ...totals };
      };
      if (parts[0] === 'cart') {
        if (method === 'GET') return send(200, cartView());
        if (method === 'POST' && parts[1] === 'items') {
          const p = db.products.find((x) => x.id === body.productId || x.slug === body.productId);
          if (!p) return send(404, 'Product not found.');
          if ((p.audience || 'PERSONAL') === 'PROFESSIONAL') {
            return send(403, 'Professional products are available to order directly from our team.');
          }
          const sizeMl = normalizeSizeMl(body.sizeMl ?? body.size);
          const quantity = Math.max(1, Math.round(Number(body.quantity || 1)) || 1);
          const existing = cart.items.find((i) => i.productId === p.id && normalizeSizeMl(i.sizeMl) === sizeMl);
          if (existing) existing.quantity += quantity;
          else cart.items.push({ id: uid('cart'), productId: p.id, sizeMl, quantity });
          dirty = true; return finish(201, cartView());
        }
        if (method === 'PUT' && parts[1] === 'items') {
          const item = cart.items.find((i) => i.id === parts[2] || i.productId === parts[2]);
          if (item) item.quantity = Math.max(1, Number(body.quantity || 1));
          dirty = true; return finish(200, cartView());
        }
        if (method === 'DELETE' && parts[1] === 'items') {
          cart.items = cart.items.filter((i) => i.id !== parts[2] && i.productId !== parts[2]);
          dirty = true; return finish(200, cartView());
        }
        if (method === 'DELETE') { cart.items = []; dirty = true; return finish(200, cartView()); }
      }
      if (parts[0] === 'addresses') {
        const mine = db.addresses.filter((a) => a.userId === user.id);
        if (method === 'GET') return send(200, mine);
        if (method === 'POST') {
          const addr = { id: uid('addr'), userId: user.id, ...body, createdAt: now() };
          if (addr.fullName) addr.fullName = formatPersonName(addr.fullName);
          db.addresses.push(addr); dirty = true; return finish(201, addr);
        }
        const addr = db.addresses.find((a) => a.id === parts[1] && a.userId === user.id);
        if (!addr) return send(404, 'Address not found.');
        if (method === 'PUT') { Object.assign(addr, body, { id: addr.id, userId: user.id }); if (addr.fullName) addr.fullName = formatPersonName(addr.fullName); dirty = true; return finish(200, addr); }
        if (method === 'DELETE') { db.addresses = db.addresses.filter((a) => a.id !== addr.id); dirty = true; return finish(200, { deleted: true }); }
      }
      if (parts[0] === 'orders') {
        if (method === 'GET' && !parts[1]) {
          const rows = user.role === 'ADMIN' ? db.orders : db.orders.filter((o) => o.userId === user.id);
          return send(200, rows.map((o) => ({ ...o, user: publicUser(db.users.find((u) => u.id === o.userId)) })));
        }
        if (method === 'POST' && !parts[1]) {
          const items = (body.items?.length ? body.items : cart.items).map((i) => {
            const p = db.products.find((x) => x.id === i.productId || x.slug === i.productId);
            if (!p) return null;
            const sizeMl = normalizeSizeMl(i.sizeMl ?? i.size);
            return {
              productId: p.id, productName: p.name, sizeMl, size: sizeLabel(sizeMl),
              quantity: Math.max(1, Math.round(Number(i.quantity || 1)) || 1),
              // Server-side size price; any client-sent price is ignored.
              unitPricePaise: sizePricePaise(p.pricePaise, sizeMl),
            };
          }).filter(Boolean);
          if (!items.length) return send(400, 'Order has no items.');
          if (items.some((i) => (db.products.find((x) => x.id === i.productId)?.audience || 'PERSONAL') === 'PROFESSIONAL')) {
            return send(403, 'Professional products are available to order directly from our team.');
          }
          const qtyByProduct = {};
          items.forEach((i) => { qtyByProduct[i.productId] = (qtyByProduct[i.productId] || 0) + i.quantity; });
          for (const [productId, qty] of Object.entries(qtyByProduct)) {
            const p = db.products.find((x) => x.id === productId);
            if (p.stock < qty) return send(409, `Insufficient stock for ${p.name}.`);
          }
          items.forEach((i) => { db.products.find((x) => x.id === i.productId).stock -= i.quantity; });
          const order = {
            id: uid('ord'), orderNumber: `FC-${Date.now().toString(36).toUpperCase()}`,
            userId: user.id, items, ...bundleTotalsPaise(items),
            orderStatus: 'PENDING_PAYMENT', paymentStatus: 'PENDING', paymentMethod: body.paymentMethod || 'RAZORPAY',
            shippingSnapshot: body.shippingAddress || body.address
              || db.addresses.find((a) => a.id === body.addressId && a.userId === user.id) || {},
            createdAt: now(),
          };
          db.orders.unshift(order); cart.items = []; dirty = true;
          const itemLines = order.items.map((i) =>
            `${i.productName} (${i.size || sizeLabel(i.sizeMl)}) x ${i.quantity} - ${inr(i.unitPricePaise * i.quantity)}`);
          const totalLines = [
            ...(order.bundleDiscountPaise > 0 ? [
              `Subtotal: ${inr(order.subtotalPaise)}`,
              `Bundle discount (${Math.round(order.bundleRate * 100)}%): -${inr(order.bundleDiscountPaise)}`,
            ] : []),
            `Total: ${inr(order.totalPaise)}`,
          ];
          const ship = order.shippingSnapshot || {};
          const shipLine = [ship.fullName, ship.addressLine1 || ship.address, ship.city, ship.state, ship.pinCode || ship.pincode]
            .filter(Boolean).join(', ');
          await Promise.all([
            notifyByEmail(user.email, `Order placed ${order.orderNumber} - Fulcrum Cosmotech`,
              'Thank you, your order is placed',
              [`Order reference: ${order.orderNumber}`, ...itemLines, ...totalLines,
               'Payment is pending. Our team will contact you to complete payment and confirm delivery.']),
            notifyByEmail(NOTIFY_EMAIL(), `New order ${order.orderNumber} - Fulcrum Cosmotech`,
              'New order received',
              [`Order reference: ${order.orderNumber}`,
               `Customer: ${formatPersonName(user.fullName) || user.email} (${user.email})`,
               ...(user.phone ? [`Phone: ${user.phone}`] : []),
               ...itemLines, ...totalLines,
               'Payment status: pending',
               ...(shipLine ? [`Delivery address: ${shipLine}`] : [])]),
          ]);
          return finish(201, { ...order, paymentConfigured: paymentConfigured() });
        }
        const order = db.orders.find((o) => o.id === parts[1] || o.orderNumber === parts[1]);
        if (!order) return send(404, 'Order not found.');
        if (method === 'GET') return send(200, order);
        if (method === 'PUT' && parts[2] === 'status') {
          if (!requireAdmin()) return;
          order.orderStatus = body.status || order.orderStatus;
          if (['DELIVERED', 'COMPLETED'].includes(order.orderStatus)) maybeGenerateCommission(db, order);
          dirty = true;
          return finish(200, order);
        }
        if (method === 'POST' && parts[2] === 'cancel') {
          order.orderStatus = 'CANCELLED'; dirty = true; return finish(200, order);
        }
      }
      if (parts[0] === 'payments') {
        if (parts[1] === 'config' && method === 'GET') {
          return send(200, { paymentConfigured: paymentConfigured() });
        }
        if (parts[1] === 'create-order' && method === 'POST') {
          const order = db.orders.find((o) => o.id === body.orderId && o.userId === user.id);
          if (!order) return send(404, 'Order not found.');
          if (!paymentConfigured()) {
            // No keys yet: order stays PENDING_PAYMENT, team completes
            // payment with the customer directly. Never open Razorpay.
            return send(200, { paymentConfigured: false, configured: false,
              message: 'Order placed. Our team will contact you to complete payment.' });
          }
          try {
            const auth = Buffer.from(
              `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
            const resp = await fetch('https://api.razorpay.com/v1/orders', {
              method: 'POST',
              headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ amount: order.totalPaise, currency: 'INR',
                receipt: order.orderNumber, notes: { orderId: order.id } }),
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok || !data.id) {
              console.error('Razorpay order create failed', resp.status);
              return send(502, 'Could not start the payment right now. Your order is saved — please retry.');
            }
            order.razorpayOrderId = data.id; dirty = true;
            return finish(200, { paymentConfigured: true, configured: true,
              keyId: process.env.RAZORPAY_KEY_ID, razorpayOrderId: data.id,
              amountPaise: order.totalPaise, currency: 'INR' });
          } catch (e) {
            console.error('Razorpay order create error', e.message);
            return send(502, 'Could not start the payment right now. Your order is saved — please retry.');
          }
        }
        if (parts[1] === 'verify' && method === 'POST') {
          const order = db.orders.find((o) => o.id === body.orderId && o.userId === user.id);
          if (!order) return send(404, 'Order not found.');
          if (!paymentConfigured()) return send(200, { verified: false, paymentConfigured: false });
          const expect = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${body.razorpayOrderId}|${body.razorpayPaymentId}`).digest('hex');
          const ok = typeof body.razorpaySignature === 'string'
            && body.razorpaySignature.length === expect.length
            && crypto.timingSafeEqual(Buffer.from(body.razorpaySignature), Buffer.from(expect));
          if (!ok) return send(200, { verified: false });
          order.paymentStatus = 'PAID'; order.orderStatus = 'CONFIRMED';
          order.razorpayPaymentId = body.razorpayPaymentId;
          maybeGenerateCommission(db, order);
          dirty = true;
          await notifyByEmail(user.email, `Payment received ${order.orderNumber} - Fulcrum Cosmotech`,
            'Payment received, order confirmed',
            [`Order reference: ${order.orderNumber}`,
             ...order.items.map((i) => `${i.productName} (${i.size || sizeLabel(i.sizeMl)}) x ${i.quantity} - ${inr(i.unitPricePaise * i.quantity)}`),
             ...(order.bundleDiscountPaise > 0 ? [`Bundle discount (${Math.round(order.bundleRate * 100)}%): -${inr(order.bundleDiscountPaise)}`] : []),
             `Total paid: ${inr(order.totalPaise)}`]);
          return finish(200, { verified: true, order });
        }
        return send(404, 'Not found.');
      }
    }

    // ---------- channel partner application (guest) ----------
    // Simple form: name, phone, city, state. Recorded for admin; the
    // applicant is also sent to the client's WhatsApp from the frontend.
    if (parts[0] === 'channel-partners' && parts[1] === 'apply' && method === 'POST') {
      const name = formatPersonName(body.name || body.contactName || '');
      const digits = String(body.phone || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
      const city = String(body.city || '').trim();
      const state = String(body.state || '').trim();
      if (name.length < 2) return send(400, 'Please enter your full name.');
      if (!/^[6-9]\d{9}$/.test(digits)) return send(400, 'Please enter a valid 10-digit Indian mobile number.');
      if (!city || !state) return send(400, 'Please select your city.');
      const app = {
        id: uid('partner'), userId: user?.id || null,
        name, contactName: name, businessName: name,
        phone: `+91 ${digits}`, city, state,
        email: user?.email || '', address: '', source: 'WHATSAPP_FORM',
        status: 'PENDING', createdAt: now(),
      };
      db.channelPartners.unshift(app); dirty = true;
      await notifyByEmail(NOTIFY_EMAIL(), 'New channel partner application - Fulcrum Cosmotech',
        'New channel partner application',
        leadLines(app, [['name', 'Name'], ['phone', 'Phone'], ['city', 'City'], ['state', 'State']]));
      return finish(201, app);
    }

    // ---------- doctor / channel partner ----------
    if (parts[0] === 'doctor-verification' || parts[0] === 'channel-partners') {
      if (!requireUser()) return;
      if (parts[0] === 'doctor-verification') {
        const myDocs = () => (db.doctorDocuments || []).filter((d) => d.userId === user.id).map(docMeta);
        if (method === 'GET') {
          if (!user.doctorVerification) return send(200, { status: 'NOT_SUBMITTED', documents: myDocs() });
          return send(200, { ...user.doctorVerification, documents: myDocs() });
        }
        if (method === 'POST' && parts[1] === 'documents') {
          // File arrives as base64 JSON (same pattern as admin product
          // images); stored in the private Blob store, never public.
          // Admin views it through a short-lived signed URL only.
          if (!user.doctorVerification) return send(400, 'Please submit your verification details first, then upload documents.');
          if (!body.dataBase64 && Number(req.headers['content-length'] || 0) > 0) {
            return send(413, 'That document is too large to upload. Please choose a smaller file (under 5 MB).');
          }
          const DOC_TYPES = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };
          const type = String(body.contentType || '').toLowerCase();
          if (!DOC_TYPES[type]) return send(400, 'Only PDF, JPEG or PNG documents are allowed.');
          const buf = Buffer.from(String(body.dataBase64 || ''), 'base64');
          if (!buf.length) return send(400, 'The selected document is empty.');
          if (buf.length > 5 * 1024 * 1024) return send(400, 'Document must be under 5 MB.');
          const magicOk = (type === 'application/pdf' && buf.subarray(0, 4).toString() === '%PDF')
            || (type === 'image/jpeg' && buf[0] === 0xff && buf[1] === 0xd8)
            || (type === 'image/png' && buf.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])));
          if (!magicOk) return send(400, 'The selected file is not a valid PDF, JPEG or PNG document.');
          const documentType = ['MEDICAL_LICENSE', 'CLINIC_REGISTRATION', 'OTHER'].includes(body.documentType)
            ? body.documentType : 'OTHER';
          const doc = {
            id: uid('docfile'), userId: user.id, verificationId: user.doctorVerification.id,
            documentType,
            originalName: String(body.fileName || `document.${DOC_TYPES[type]}`).slice(0, 150),
            contentType: type, sizeBytes: buf.length, uploadedAt: now(),
            pathname: '',
          };
          doc.pathname = `doctor-documents/${user.id}/${doc.id}.${DOC_TYPES[type]}`;
          await put(doc.pathname, buf, {
            access: 'private', addRandomSuffix: false, contentType: type, cacheControlMaxAge: 0,
          });
          if (!Array.isArray(db.doctorDocuments)) db.doctorDocuments = [];
          db.doctorDocuments.unshift(doc); dirty = true;
          return finish(201, docMeta(doc));
        }
        if (method === 'POST' && !parts[1]) {
          const documents = myDocs();
          user.doctorVerification = {
            id: user.doctorVerification?.id || uid('doc'),
            licenseNumber: String(body.licenseNumber || '').slice(0, 100),
            clinicName: String(body.clinicName || '').slice(0, 150),
            status: 'PENDING', submittedAt: now(),
          };
          dirty = true; return finish(201, { ...user.doctorVerification, documents });
        }
      }
      if (parts[0] === 'channel-partners') {
        if (method === 'POST' && parts[1] === 'apply') {
          const app = { id: uid('partner'), userId: user.id, ...body, status: 'PENDING', createdAt: now() };
          db.channelPartners.unshift(app); dirty = true; return finish(201, app);
        }
        if (method === 'GET' && parts[1] === 'me' && !parts[2]) {
          const partner = db.channelPartners.find((p) => p.userId === user.id) || null;
          if (!partner) return send(200, null);
          return send(200, { application: partner, partner: partnerView(db, partner) });
        }
        if (method === 'GET' && parts[1] === 'me' && parts[2] === 'commissions') {
          return send(200, (db.commissions || []).filter((c) => c.userId === user.id).map((c) => commissionView(db, c)));
        }
        if (method === 'POST' && parts[1] === 'me' && parts[2] === 'agreement') {
          const partner = db.channelPartners.find((p) => p.userId === user.id);
          if (!partner) return send(404, 'Partner application not found.');
          const agreement = {
            id: uid('agree'), agreementVersion: String(body.agreementVersion || ''),
            acceptedAt: now(),
          };
          if (!Array.isArray(partner.agreements)) partner.agreements = [];
          partner.agreements = [agreement,
            ...partner.agreements.filter((a) => a.agreementVersion !== agreement.agreementVersion)];
          partner.agreementAcceptedAt = agreement.acceptedAt;
          dirty = true; return finish(200, agreement);
        }
      }
    }

    // Signed doctor-document file access (admin opens this URL in a new
    // tab, so it cannot carry the Authorization header; the HMAC token
    // is issued only by the admin download endpoint and expires in
    // 10 minutes).
    if (parts[0] === 'admin' && parts[1] === 'doctor-verification-documents'
      && parts[3] === 'file' && method === 'GET') {
      const doc = (db.doctorDocuments || []).find((d) => d.id === parts[2]);
      const [exp, sig] = String(url.searchParams.get('token') || '').split('.');
      const expect = crypto.createHmac('sha256', JWT_SECRET)
        .update(`docfile:${parts[2]}:${exp}`).digest('base64url');
      if (!doc || !exp || Number(exp) < Date.now() || !sig
        || sig.length !== expect.length
        || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) {
        return send(403, 'This document link has expired. Please open it again from the admin dashboard.');
      }
      const result = await get(doc.pathname, { access: 'private' }).catch(() => null);
      if (!result || !result.stream) return send(404, 'Document not found.');
      const buf = Buffer.from(await new Response(result.stream).arrayBuffer());
      res.setHeader('Content-Type', doc.contentType);
      res.setHeader('Content-Disposition', `inline; filename="${doc.originalName.replace(/"/g, '')}"`);
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).end(buf);
    }

    // ---------- direct media upload tokens (admin only) ----------
    // Videos (and large photos) upload straight from the browser to
    // Blob storage with a short-lived client token, bypassing the
    // ~4.5 MB serverless payload limit. Only a signed-in admin can
    // get a token; type + size limits are baked into the token.
    if (parts[0] === 'admin' && parts[1] === 'blob-upload' && method === 'POST') {
      // The upload-completed callback comes from Vercel (no admin
      // session) and is a no-op here: the admin UI registers the
      // finished upload itself. Token generation requires admin.
      if (body?.type === 'blob.upload-completed') return res.status(200).json({ response: 'ok' });
      if (!requireAdmin()) return;
      try {
        const result = await handleUpload({
          request: req,
          body,
          onBeforeGenerateToken: async (pathname, clientPayload) => {
            if (!/^product-media\/[A-Za-z0-9._-]+$/.test(pathname)) {
              throw new Error('Uploads must go to the product media folder.');
            }
            let payload = {};
            try { payload = JSON.parse(clientPayload || '{}'); } catch { payload = {}; }
            const isVideo = payload.mediaType === 'video';
            return {
              allowedContentTypes: isVideo
                ? Object.keys(VIDEO_TYPES)
                : Object.keys(IMAGE_TYPES),
              maximumSizeInBytes: isVideo ? 100 * 1024 * 1024 : 15 * 1024 * 1024,
              addRandomSuffix: true,
              cacheControlMaxAge: 31536000,
              tokenPayload: JSON.stringify({ productId: payload.productId || null }),
            };
          },
          onUploadCompleted: async () => {},
        });
        return res.status(200).json(result);
      } catch (e) {
        return send(400, e.message || 'Unable to start the upload.');
      }
    }

    // ---------- admin ----------
    if (parts[0] === 'admin') {
      if (!requireAdmin()) return;
      if (parts[1] === 'stats') {
        return send(200, {
          totalRevenue: db.orders.filter((o) => o.paymentStatus === 'PAID').reduce((s, o) => s + o.totalPaise, 0) / 100,
          totalProducts: db.products.filter((p) => p.isActive !== false).length,
          totalBrands: (db.brands || []).filter((b) => b.isActive !== false).length,
          totalOrders: db.orders.length,
          pendingOrders: db.orders.filter((o) => ['PENDING_PAYMENT', 'PLACED', 'CONFIRMED', 'PROCESSING'].includes(o.orderStatus)).length,
          totalCustomers: db.users.filter((u) => u.role === 'CUSTOMER').length,
        });
      }
      if (parts[1] === 'customers' && method === 'GET') {
        return send(200, db.users.filter((u) => u.role === 'CUSTOMER').map((u) => ({
          ...publicUser(u),
          totalSpentPaise: db.orders.filter((o) => o.userId === u.id && o.paymentStatus === 'PAID').reduce((s, o) => s + o.totalPaise, 0),
        })));
      }
      if (parts[1] === 'customers' && parts[3] === 'status') {
        const target = db.users.find((u) => u.id === parts[2]);
        if (!target) return send(404, 'Customer not found.');
        target.isActive = body.isActive !== false; dirty = true;
        return finish(200, publicUser(target));
      }
      const adminLists = { quotes: 'quotes', enquiries: 'enquiries', 'academy-applications': 'academyApplications' };
      if (adminLists[parts[1]]) {
        const coll = db[adminLists[parts[1]]];
        if (method === 'GET') return send(200, coll);
        if (method === 'PUT' && parts[3] === 'status') {
          const item = coll.find((x) => x.id === parts[2]);
          if (!item) return send(404, 'Record not found.');
          item.status = body.status || item.status; dirty = true;
          return finish(200, item);
        }
      }
      if (parts[1] === 'settings') {
        if (method === 'GET') return send(200, db.settings || { commissionRateBps: 0 });
        if (method === 'PUT' || method === 'POST') {
          const rateBps = Math.round(Number(body.commissionRateBps ?? 0));
          if (!Number.isFinite(rateBps) || rateBps < 0 || rateBps > 10000) {
            return send(400, 'Commission rate must be between 0% and 100%.');
          }
          db.settings = { ...(db.settings || {}), commissionRateBps: rateBps };
          dirty = true; return finish(200, db.settings);
        }
      }
      if (parts[1] === 'doctor-verifications' && method === 'GET') {
        return send(200, db.users.filter((u) => u.doctorVerification).map((u) => ({
          ...u.doctorVerification,
          userId: u.id, fullName: formatPersonName(u.fullName), email: u.email,
          user: { id: u.id, fullName: formatPersonName(u.fullName), email: u.email },
          documents: (db.doctorDocuments || []).filter((d) => d.userId === u.id).map(docMeta),
        })));
      }
      if (parts[1] === 'doctor-verifications' && parts[3] === 'review') {
        const target = db.users.find((u) => u.doctorVerification?.id === parts[2]);
        if (!target) return send(404, 'Verification request not found.');
        const next = body.status || body.decision || 'APPROVED';
        if (next === 'APPROVED'
          && !(db.doctorDocuments || []).some((d) => d.userId === target.id)) {
          return send(400, 'Cannot approve before the applicant uploads a supporting document.');
        }
        target.doctorVerification.status = next;
        target.doctorVerification.reviewedAt = now();
        dirty = true; return finish(200, target.doctorVerification);
      }
      if (parts[1] === 'doctor-verification-documents' && parts[3] === 'download' && method === 'GET') {
        const doc = (db.doctorDocuments || []).find((d) => d.id === parts[2]);
        if (!doc) return send(404, 'Document not found.');
        const exp = Date.now() + 10 * 60 * 1000;
        const sig = crypto.createHmac('sha256', JWT_SECRET)
          .update(`docfile:${doc.id}:${exp}`).digest('base64url');
        return send(200, {
          url: `/api/admin/doctor-verification-documents/${doc.id}/file?token=${exp}.${sig}`,
          originalName: doc.originalName, expiresAt: new Date(exp).toISOString(),
        });
      }
      if (parts[1] === 'channel-partners') {
        if (parts[2] === 'applications' && method === 'GET') {
          return send(200, db.channelPartners.map((app) => {
            const appUser = app.userId ? db.users.find((u) => u.id === app.userId) : null;
            return {
              ...app,
              user: appUser ? {
                id: appUser.id, fullName: formatPersonName(appUser.fullName), email: appUser.email,
                channelPartner: { id: app.id, status: app.status },
              } : null,
            };
          }));
        }
        if (parts[2] === 'applications' && parts[4] === 'review') {
          const app = db.channelPartners.find((p) => p.id === parts[3]);
          if (!app) return send(404, 'Application not found.');
          app.status = body.status || body.decision || 'APPROVED';
          if (body.commissionRateBps !== undefined && body.commissionRateBps !== null) {
            const rateBps = Math.round(Number(body.commissionRateBps));
            if (!Number.isFinite(rateBps) || rateBps < 0 || rateBps > 10000) {
              return send(400, 'Commission rate must be between 0% and 100%.');
            }
            app.commissionRateBps = rateBps;
          }
          app.reviewedAt = now(); dirty = true;
          return finish(200, app);
        }
        if (parts[2] === 'commissions' && method === 'GET') {
          return send(200, (db.commissions || []).map((c) => commissionView(db, c)));
        }
        if (parts[2] === 'commissions' && parts[4] === 'status') {
          const c = db.commissions.find((x) => x.id === parts[3]);
          if (!c) return send(404, 'Commission not found.');
          const next = body.status || c.status;
          const allowed = { PENDING: ['APPROVED', 'REVERSED'], APPROVED: ['PAID', 'REVERSED'], PAID: [], REVERSED: [] };
          if (next !== c.status && !(allowed[c.status] || []).includes(next)) {
            return send(400, `Commission cannot move from ${c.status} to ${next}.`);
          }
          if (next === 'PAID' && !String(body.note || '').trim()) {
            return send(400, 'A payout reference is required before marking a commission paid.');
          }
          c.status = next;
          if (body.note) c.note = String(body.note).slice(0, 300);
          if (next === 'PAID') c.paidAt = now();
          if (next === 'REVERSED') c.reversedAt = now();
          dirty = true; return finish(200, commissionView(db, c));
        }
        if (parts[3] === 'territories') {
          const app = db.channelPartners.find((p) => p.id === parts[2]);
          if (!app) return send(404, 'Partner not found.');
          const pinCodes = [...new Set((body.pinCodes || [])
            .map((pin) => String(pin).replace(/\D/g, ''))
            .filter((pin) => /^\d{6}$/.test(pin)))];
          app.pinCodes = pinCodes; dirty = true;
          return finish(200, { id: app.id, pinCodes, count: pinCodes.length });
        }
      }
    }

    return send(404, `Route not found: ${method} /api/${parts.join('/')}`);
  } catch (error) {
    console.error('API error', error);
    return send(500, 'Internal server error. Please try again in a few moments.');
  }
}
