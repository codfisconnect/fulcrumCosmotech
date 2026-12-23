import React, { useEffect, useState } from 'react';
import { ShieldCheck, Users, FileCheck2, Clock3, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { ProductsPage } from './ProductsPage';
import { WhatsAppQuoteButton } from '../components/WhatsAppQuoteButton';
import { INDIAN_CITIES } from '../data/indianCities';
import { channelPartnerWhatsAppUrl } from '../lib/whatsapp';

const PARTNER_AGREEMENT_VERSION = 'FC-CHANNEL-PARTNER-ACK-2026-12-1';

const fieldStyle = {
  width: '100%', minHeight: 48, padding: '0.85rem 1rem', border: '1px solid #CBD5E1',
  borderRadius: 10, fontSize: 16, color: '#0F172A', background: '#FFFFFF',
  boxSizing: 'border-box',
};

const AccessProgramsPageInner = ({ mode = 'doctor', openAuthModal, openSkincareDetail }) => {
  const { user, refreshProfile } = useAuth();
  const isPartner = mode === 'partner';
  const [loading, setLoading] = useState(Boolean(user));
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState('');
  const [documentFile, setDocumentFile] = useState(null);
  const [documentType, setDocumentType] = useState('MEDICAL_LICENSE');
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const [error, setError] = useState('');
  const [account, setAccount] = useState(null);
  const [agreementChecked, setAgreementChecked] = useState(false);
  const [acceptingAgreement, setAcceptingAgreement] = useState(false);
  const [form, setForm] = useState({
    licenseNumber: '', clinicName: '', businessName: '', contactName: '',
    phone: user?.phone || '', email: user?.email || '', address: '', city: '', state: '', message: '',
    name: user?.fullName || '',
  });
  const [cityQuery, setCityQuery] = useState('');
  const [cityOpen, setCityOpen] = useState(false);
  const cityMatches = INDIAN_CITIES.filter((c) =>
    c.city.toLowerCase().includes(cityQuery.trim().toLowerCase())).slice(0, 30);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const load = async () => {
      try {
        const data = await apiFetch(isPartner ? '/api/channel-partners/me' : '/api/doctor-verification/me');
        setAccount(data);
        if (!isPartner && data?.status === 'APPROVED') {
          await refreshProfile?.();
        }
        if (!isPartner && data?.status && data.status !== 'NOT_SUBMITTED') {
          setForm((current) => ({ ...current, licenseNumber: data.licenseNumber || '', clinicName: data.clinicName || '' }));
        }
      } catch (e) {
        setError(e.message || 'Unable to load your application status.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user?.id, isPartner]);

  const acceptPartnerAcknowledgment = async (event) => {
    event.preventDefault();
    if (!agreementChecked) {
      setError('Please confirm that you have read the partner program acknowledgment.');
      return;
    }
    setAcceptingAgreement(true);
    setError('');
    try {
      const agreement = await apiFetch('/api/channel-partners/me/agreement', {
        method: 'POST',
        body: JSON.stringify({ agreementVersion: PARTNER_AGREEMENT_VERSION }),
      });
      setAccount((current) => ({
        ...current,
        partner: {
          ...current?.partner,
          agreements: [agreement, ...(current?.partner?.agreements || []).filter((item) => item.agreementVersion !== PARTNER_AGREEMENT_VERSION)],
        },
      }));
      setNotice('Partner program acknowledgment recorded.');
    } catch (e) {
      setError(e.message || 'Unable to record the acknowledgment.');
    } finally {
      setAcceptingAgreement(false);
    }
  };

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const uploadDocument = async (event) => {
    event.preventDefault();
    if (!documentFile) { setError('Choose a PDF, JPEG, or PNG document first.'); return; }
    setUploadingDocument(true); setError(''); setNotice('');
    try {
      const body = new FormData();
      body.append('document', documentFile);
      body.append('documentType', documentType);
      const result = await apiFetch('/api/doctor-verification/documents', { method: 'POST', body });
      setAccount((current) => ({ ...(current || {}), documents: [...(current?.documents || []), result] }));
      setDocumentFile(null);
      setNotice('Your document was uploaded securely.');
    } catch (e) {
      setError(e.message || 'Unable to upload the document.');
    } finally {
      setUploadingDocument(false);
    }
  };

  const submitPartner = async (event) => {
    event.preventDefault();
    const name = form.name.trim();
    const digits = form.phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
    if (name.length < 2) { setError('Please enter your full name.'); return; }
    if (!/^[6-9]\d{9}$/.test(digits)) { setError('Please enter a valid 10-digit Indian mobile number.'); return; }
    if (!form.city || !form.state) { setError('Please select your city from the dropdown.'); return; }
    const phone = `+91 ${digits}`;
    setSubmitting(true); setError(''); setNotice('');
    // Record in the backend/admin first (best effort) — WhatsApp must
    // open even if the API call fails.
    try {
      await apiFetch('/api/channel-partners/apply', {
        method: 'POST',
        body: JSON.stringify({ name, phone, city: form.city, state: form.state }),
      });
    } catch (e) { /* WhatsApp is the primary channel */ }
    setSubmitting(false);
    setNotice('Opening WhatsApp with your details — just press send and our team will call you to verify.');
    window.open(channelPartnerWhatsAppUrl({ name, phone, city: form.city, state: form.state }), '_blank', 'noopener');
  };

  const submit = async (event) => {
    if (isPartner) return submitPartner(event);
    event.preventDefault();
    if (!user) { openAuthModal?.(); return; }
    setSubmitting(true); setError(''); setNotice('');
    try {
      const payload = { licenseNumber: form.licenseNumber, clinicName: form.clinicName };
      const result = await apiFetch('/api/doctor-verification', { method: 'POST', body: JSON.stringify(payload) });
      setAccount(result);
      setNotice('Your request has been submitted. Our team will review it and update your account status.');
    } catch (e) {
      setError(e.message || 'Unable to submit your request.');
    } finally {
      setSubmitting(false);
    }
  };

  const status = isPartner ? account?.application?.status || account?.partner?.status : account?.status;
  const statusText = status ? status.replaceAll('_', ' ') : 'NOT SUBMITTED';

  return (
    <main style={{ background: '#F8FAFC', minHeight: '65vh', padding: '4rem 1rem 5rem' }}>
      <div style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, margin: '0 auto 1rem', display: 'grid', placeItems: 'center', background: '#EAF2FF', color: '#0B4DA2' }}>
            {isPartner ? <Users size={30} /> : <ShieldCheck size={30} />}
          </div>
          <span style={{ color: '#F36F21', fontWeight: 800, fontSize: 12, letterSpacing: '0.12em' }}>
            {isPartner ? 'FULCRUM CHANNEL PARTNER PROGRAM' : 'PROFESSIONAL ACCESS'}
          </span>
          <h1 style={{ color: '#0A192F', fontSize: 'clamp(2rem, 5vw, 2.8rem)', margin: '0.6rem 0', fontWeight: 800 }}>
            {isPartner ? 'Become a Channel Partner' : 'Professional Skincare Access'}
          </h1>
          <p style={{ color: '#64748B', lineHeight: 1.7, maxWidth: 650, margin: '0 auto' }}>
            {isPartner
              ? 'Represent Fulcrum Cosmotech in your city. Just share your name, phone number and city — submitting opens WhatsApp with your details, and our team will call you to verify and discuss.'
              : 'Professional skincare products are available only to verified medical professionals. Submit your professional details for review.'}
          </p>
        </div>

        <section style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 20, padding: 'clamp(1.25rem, 4vw, 2.25rem)', boxShadow: '0 12px 35px rgba(15,23,42,0.05)' }}>
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0.9rem 1rem', borderRadius: 12, background: '#F1F5F9', marginBottom: '1.5rem' }}>
              {status === 'APPROVED' ? <ShieldCheck color="#15803D" size={20} /> : status === 'PENDING' ? <Clock3 color="#B45309" size={20} /> : <FileCheck2 color="#0B4DA2" size={20} />}
              <div>
                <div style={{ fontSize: 11, color: '#64748B', fontWeight: 800, letterSpacing: '0.08em' }}>APPLICATION STATUS</div>
                <div style={{ color: '#0F172A', fontWeight: 800 }}>{loading ? 'Loading...' : statusText}</div>
              </div>
            </div>
          )}

          {status === 'APPROVED' && isPartner ? (
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              <div style={{ textAlign: 'center' }}>
                <ShieldCheck size={34} color="#15803D" />
                <h2 style={{ color: '#0A192F' }}>Channel partner account approved</h2>
                <p style={{ color: '#64748B' }}>Review the program acknowledgment before viewing your partner dashboard.</p>
              </div>
              {!(account?.partner?.agreements || []).some((item) => item.agreementVersion === PARTNER_AGREEMENT_VERSION) ? (
                <form onSubmit={acceptPartnerAcknowledgment} style={{ border: '1px solid #E2E8F0', borderRadius: 14, padding: '1.1rem', display: 'grid', gap: '0.9rem' }}>
                  <h3 style={{ color: '#0A192F', margin: 0 }}>Partner Program Acknowledgment</h3>
                  <p style={{ color: '#64748B', fontSize: 13, lineHeight: 1.6, margin: 0 }}>This operational acknowledgment records that you have read the current partner program notes. It does not replace a separate signed commercial agreement or define tax, payment-cycle, or exclusivity terms.</p>
                  <ul style={{ color: '#334155', fontSize: 14, lineHeight: 1.7, paddingLeft: 20, margin: 0 }}>
                    <li>PIN-code territories identify the delivery areas used to attribute qualifying orders. Allocation does not by itself grant exclusive distribution rights.</li>
                    <li>The commission percentage assigned to your account is the rate used to calculate commission on orders attributed to your active territory after payment is successfully captured.</li>
                    <li>Commission records are provisional until reviewed and marked approved or paid by Fulcrum Cosmotech. Refunds, cancellations, disputes, and other adjustments may affect settlement.</li>
                    <li>You are responsible for keeping your business and contact information accurate and following applicable laws and Fulcrum brand guidelines.</li>
                  </ul>
                  <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', color: '#334155', fontSize: 13, lineHeight: 1.5 }}>
                    <input type="checkbox" checked={agreementChecked} onChange={(event) => setAgreementChecked(event.target.checked)} style={{ marginTop: 3 }} />
                    I have read and acknowledge these partner program operating notes.
                  </label>
                  <button type="submit" disabled={acceptingAgreement || !agreementChecked} style={{ border: 0, borderRadius: 999, padding: '0.85rem 1.25rem', background: '#0B4DA2', color: '#FFFFFF', fontWeight: 800, opacity: acceptingAgreement || !agreementChecked ? 0.55 : 1, cursor: acceptingAgreement ? 'wait' : 'pointer' }}>
                    {acceptingAgreement ? 'Recording...' : 'Acknowledge and Continue'}
                  </button>
                </form>
              ) : (
                <>
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem' }}>
                <strong style={{ color: '#0A192F' }}>Assigned PIN-code territories</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {(account?.partner?.territories || []).length ? account.partner.territories.map((territory) => (
                    <span key={territory.id} style={{ background: '#EAF2FF', color: '#0B4DA2', borderRadius: 999, padding: '0.4rem 0.75rem', fontWeight: 800 }}>{territory.pinCode}</span>
                  )) : <span style={{ color: '#64748B' }}>PIN codes have not been assigned yet.</span>}
                </div>
              </div>
              <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem' }}>
                <strong style={{ color: '#0A192F' }}>Commission activity</strong>
                {(account?.partner?.commissions || []).length ? account.partner.commissions.map((commission) => (
                  <div key={commission.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderTop: '1px solid #E2E8F0', padding: '0.7rem 0', marginTop: 8 }}>
                    <span>{commission.order?.orderNumber || commission.pinCode} · {commission.status}{commission.order?.paymentStatus === 'REFUNDED' || commission.order?.paymentStatus === 'PARTIALLY_REFUNDED' ? ' · order refund adjustment' : ''}</span>
                    <strong>₹ {(commission.amountPaise / 100).toLocaleString('en-IN')}</strong>
                  </div>
                )) : <p style={{ color: '#64748B', marginBottom: 0 }}>No commission records yet.</p>}
              </div>
                </>
              )}
            </div>
          ) : status === 'APPROVED' && !isPartner ? (
            <div style={{ padding: '0.25rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <ShieldCheck size={34} color="#15803D" />
                <h2 style={{ color: '#0A192F' }}>Professional access approved</h2>
                <p style={{ color: '#64748B' }}>Your account is verified. You can now view professional skincare products.</p>
              </div>
              <ProductsPage audience="PROFESSIONAL" openSkincareDetail={openSkincareDetail} />
            </div>
          ) : (
            <form onSubmit={submit} style={{ display: 'grid', gap: '1rem' }}>
              {isPartner ? (
                <>
                  <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Full Name
                    <input required maxLength={120} autoComplete="name" placeholder="Your full name" style={fieldStyle} value={form.name} onChange={update('name')} />
                  </label>
                  <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Phone Number
                    <input required type="tel" inputMode="tel" autoComplete="tel" maxLength={16} placeholder="+91 98765 43210" style={fieldStyle} value={form.phone} onChange={update('phone')} />
                  </label>
                  <div style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700, position: 'relative' }}>
                    <label htmlFor="partner-city">City</label>
                    <input
                      id="partner-city" required autoComplete="off" placeholder="Start typing your city…"
                      style={fieldStyle} value={cityOpen ? cityQuery : (form.city || cityQuery)}
                      onFocus={() => { setCityQuery(form.city || ''); setCityOpen(true); }}
                      onChange={(e) => { setCityQuery(e.target.value); setCityOpen(true); setForm((c) => ({ ...c, city: '', state: '' })); }}
                      onBlur={() => setTimeout(() => setCityOpen(false), 200)}
                    />
                    {cityOpen && (
                      <ul role="listbox" aria-label="Cities" style={{
                        position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 30, margin: '4px 0 0',
                        padding: 4, listStyle: 'none', background: '#FFFFFF', border: '1px solid #CBD5E1',
                        borderRadius: 12, boxShadow: '0 16px 40px rgba(15,23,42,0.16)',
                        maxHeight: 264, overflowY: 'auto', WebkitOverflowScrolling: 'touch',
                      }}>
                        {cityMatches.length ? cityMatches.map((c) => (
                          <li key={`${c.city}-${c.state}`}>
                            <button type="button" role="option" aria-selected={form.city === c.city && form.state === c.state}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => { setForm((cur) => ({ ...cur, city: c.city, state: c.state })); setCityQuery(c.city); setCityOpen(false); }}
                              style={{
                                display: 'flex', justifyContent: 'space-between', gap: 12, width: '100%', minHeight: 48,
                                alignItems: 'center', padding: '0.7rem 0.85rem', border: 0, borderRadius: 8,
                                background: 'transparent', color: '#0F172A', fontSize: 16, textAlign: 'left', cursor: 'pointer',
                              }}>
                              <span style={{ fontWeight: 700 }}>{c.city}</span>
                              <span style={{ color: '#64748B', fontSize: 14 }}>{c.state}</span>
                            </button>
                          </li>
                        )) : <li style={{ padding: '0.8rem 0.85rem', color: '#64748B', fontWeight: 500 }}>No matching city — try another spelling.</li>}
                      </ul>
                    )}
                  </div>
                  <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>State
                    <input readOnly aria-readonly="true" placeholder="Auto-filled from your city"
                      style={{ ...fieldStyle, background: '#F1F5F9', color: '#475569' }} value={form.state} />
                  </label>
                </>
              ) : (
                <>
                  <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Medical registration / licence number<input required maxLength={100} style={fieldStyle} value={form.licenseNumber} onChange={update('licenseNumber')} /></label>
                  <label style={{ display: 'grid', gap: 7, color: '#334155', fontWeight: 700 }}>Clinic / hospital name<input required maxLength={150} style={fieldStyle} value={form.clinicName} onChange={update('clinicName')} /></label>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '0.9rem 1rem', borderRadius: 12, background: '#FFF7ED', color: '#9A3412', fontSize: 13, lineHeight: 1.5 }}>
                    <AlertCircle size={18} style={{ flexShrink: 0 }} />
                    Upload your medical registration proof after submitting these details. Professional products remain restricted until an administrator approves your verification.
                  </div>
                  {account?.id && user && (
                    <div style={{ border: '1px solid #E2E8F0', borderRadius: 12, padding: '1rem', display: 'grid', gap: '0.75rem' }}>
                      <strong style={{ color: '#0A192F' }}>Verification documents</strong>
                      <label style={{ display: 'grid', gap: 6, color: '#334155', fontWeight: 700 }}>Document type
                        <select value={documentType} onChange={(e) => setDocumentType(e.target.value)} style={fieldStyle}>
                          <option value="MEDICAL_LICENSE">Medical registration / licence</option>
                          <option value="CLINIC_REGISTRATION">Clinic registration</option>
                          <option value="OTHER">Other supporting document</option>
                        </select>
                      </label>
                      <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => setDocumentFile(e.target.files?.[0] || null)} />
                      <button type="button" disabled={uploadingDocument || !documentFile} onClick={uploadDocument} style={{ border: '1px solid #0B4DA2', borderRadius: 999, padding: '0.7rem 1rem', color: '#0B4DA2', background: '#FFFFFF', fontWeight: 800, cursor: 'pointer' }}>
                        {uploadingDocument ? 'Uploading securely...' : 'Upload Document'}
                      </button>
                      {(account.documents || []).map((doc) => <div key={doc.id} style={{ color: '#475569', fontSize: 13 }}>{doc.documentType.replaceAll('_', ' ')} · {doc.originalName}</div>)}
                      <small style={{ color: '#64748B' }}>Accepted: PDF, JPEG, PNG. Maximum file size: 5 MB.</small>
                    </div>
                  )}
                </>
              )}
              {error && <p role="alert" style={{ color: '#B91C1C', margin: 0 }}>{error}</p>}
              {notice && <p role="status" style={{ color: '#15803D', margin: 0 }}>{notice}</p>}
              {!user && !isPartner && <p style={{ color: '#64748B', margin: 0 }}>Please sign in or create an account before submitting an application.</p>}
              <button type="submit" disabled={submitting || (!isPartner && (loading || status === 'PENDING'))} style={{ border: 0, borderRadius: 999, minHeight: 52, padding: '0.9rem 1.5rem', background: isPartner ? '#25D366' : '#F36F21', color: '#FFFFFF', fontSize: 16, fontWeight: 800, cursor: submitting ? 'wait' : 'pointer', opacity: submitting ? 0.65 : 1 }}>
                {submitting ? 'Submitting...' : isPartner ? 'Submit Application on WhatsApp' : status === 'PENDING' ? 'Application under review' : 'Submit Verification Details'}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
};


// Professional skincare (client-confirmed rule, 23 Dec 2026): products and
// prices are displayed to everyone with a professional-use disclaimer, but
// there is NO direct purchase on the website. Quote/purchase happens on the
// client's WhatsApp, where genuine doctors are verified before supply.
const ProfessionalSkincarePage = ({ openSkincareDetail }) => (
  <main style={{ background: '#F8FAFC', minHeight: '65vh', padding: '1.25rem 1rem 3rem' }}>
    <div style={{ maxWidth: 1100, margin: '0 auto', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '1rem' }}>
      <section aria-label="Professional use disclaimer" style={{
        background: '#FFF7ED', border: '1px solid #FDBA74', borderRadius: 16,
        padding: '1rem 1.1rem', display: 'grid', gap: '0.85rem',
      }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
          <AlertCircle size={22} color="#EA580C" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong style={{ color: '#9A3412', fontSize: '1rem' }}>For professional use only</strong>
            <p style={{ color: '#7C2D12', margin: '0.3rem 0 0', lineHeight: 1.55, fontSize: '0.92rem' }}>
              These products are for doctors and clinics only and are not sold
              directly on this website. To get a quote or place an order,
              contact us on WhatsApp — our team will verify your professional
              details there and arrange supply.
            </p>
          </div>
        </div>
        <WhatsAppQuoteButton style={{ justifySelf: 'start' }} />
      </section>
      <ProductsPage audience="PROFESSIONAL" openSkincareDetail={openSkincareDetail} />
    </div>
  </main>
);

export const AccessProgramsPage = ({ mode = 'doctor', openAuthModal, openSkincareDetail }) => (
  mode === 'partner'
    ? <AccessProgramsPageInner mode={mode} openAuthModal={openAuthModal} openSkincareDetail={openSkincareDetail} />
    : <ProfessionalSkincarePage openSkincareDetail={openSkincareDetail} />
);
