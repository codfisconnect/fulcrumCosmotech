// Product photos & videos: compression + upload helpers.
//
// Salman, 24 Dec 2026: images must stay CLEAR — not blurry or dull —
// but file size should be reduced so pages stay fast. Settings:
//   - max dimension 1600px (sharp on mobile and desktop zoom)
//   - WebP quality 0.85 (JPEG 0.88 fallback where WebP is missing)
//   - only if still over 2.5 MB: quality steps 0.80, then 0.75,
//     keeping the full 1600px — never shrinking dimensions further
//   - small images are never upscaled or re-compressed
//   - transparent PNGs keep their transparency (WebP with alpha)
// Videos upload as-is (no re-encoding in the browser).
//
// Uploads go straight from the browser to Blob storage using a
// short-lived admin token from /api/admin/blob-upload, so large
// videos never hit the serverless payload limit. If direct upload
// is unavailable, photos fall back to the base64 endpoint.

import { apiFetch } from './api';

export const MAX_PRODUCT_MEDIA = 30;
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

const VIDEO_EXT = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
const IMAGE_EXT = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp',
  'image/gif': 'gif', 'image/avif': 'avif',
};

export const mediaKindOfFile = (file) => {
  const type = (file?.type || '').toLowerCase();
  if (VIDEO_EXT[type] || /\.(mp4|webm|mov)$/i.test(file?.name || '')) return 'video';
  if (type.startsWith('image/')) return 'image';
  return null;
};

export const videoContentType = (file) => {
  const type = (file?.type || '').toLowerCase();
  if (VIDEO_EXT[type]) return type;
  if (/\.mov$/i.test(file?.name || '')) return 'video/quicktime';
  if (/\.webm$/i.test(file?.name || '')) return 'video/webm';
  return 'video/mp4';
};

const hasAlpha = (ctx, width, height) => {
  try {
    const step = Math.max(1, Math.floor(Math.max(width, height) / 64));
    const data = ctx.getImageData(0, 0, width, height).data;
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        if (data[(y * width + x) * 4 + 3] < 250) return true;
      }
    }
  } catch (e) { /* tainted or huge canvas: assume opaque */ }
  return false;
};

// Compress one photo for clarity + speed. Returns { blob, contentType }.
export async function compressProductPhoto(file) {
  const type = (file.type || '').toLowerCase();
  // Animated GIFs and already-small photos pass through untouched.
  if (type === 'image/gif') return { blob: file, contentType: 'image/gif' };
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch (e) {
    try { bmp = await createImageBitmap(file); } catch (e2) { bmp = null; }
  }
  if (!bmp) return { blob: file, contentType: IMAGE_EXT[type] ? type : 'image/jpeg' };
  const maxDim = Math.max(bmp.width, bmp.height);
  if (maxDim <= 1600 && file.size <= 1.5 * 1024 * 1024
    && ['image/jpeg', 'image/png', 'image/webp'].includes(type)) {
    return { blob: file, contentType: type };
  }
  const scale = Math.min(1, 1600 / maxDim);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bmp.width * scale));
  canvas.height = Math.max(1, Math.round(bmp.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const alpha = type === 'image/png' && hasAlpha(ctx, canvas.width, canvas.height);
  const render = (mime, quality) => new Promise((res) => canvas.toBlob(res, mime, quality));
  // WebP keeps quality high at small size and supports transparency.
  let blob = await render('image/webp', alpha ? 0.9 : 0.85);
  let contentType = 'image/webp';
  if (!blob || blob.type !== 'image/webp') {
    blob = alpha ? await render('image/png') : await render('image/jpeg', 0.88);
    contentType = alpha ? 'image/png' : 'image/jpeg';
  }
  if (blob && blob.size > 2.5 * 1024 * 1024 && contentType !== 'image/png') {
    const smaller = await render(contentType, 0.8);
    if (smaller) blob = smaller;
  }
  if (blob && blob.size > 2.5 * 1024 * 1024 && contentType !== 'image/png') {
    const smaller = await render(contentType, 0.75);
    if (smaller) blob = smaller;
  }
  if (!blob) return { blob: file, contentType: IMAGE_EXT[type] ? type : 'image/jpeg' };
  // Never ship something bigger than the original.
  if (blob.size >= file.size && maxDim <= 2400
    && ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(type)) {
    return { blob: file, contentType: type };
  }
  return { blob, contentType };
}

const safeName = (name) => String(name || 'media')
  .toLowerCase().replace(/\.[a-z0-9]+$/i, '').replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '').slice(0, 40) || 'media';

// Upload one prepared file directly to Blob storage; returns the
// pathname + content type to register on the product.
async function directUpload(productId, fileName, blob, contentType, mediaType, onProgress) {
  const { upload } = await import('@vercel/blob/client');
  const token = localStorage.getItem('fulcrum_jwt');
  const ext = (VIDEO_EXT[contentType] || IMAGE_EXT[contentType] || 'bin');
  const pathname = `product-media/${safeName(fileName)}-${Date.now()}.${ext}`;
  const result = await upload(pathname, blob, {
    access: 'private',
    handleUploadUrl: '/api/admin/blob-upload',
    contentType,
    multipart: blob.size > 8 * 1024 * 1024,
    clientPayload: JSON.stringify({ productId, mediaType }),
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    onUploadProgress: onProgress
      ? ({ percentage }) => onProgress(Math.round(percentage))
      : undefined,
  });
  return { pathname: result.pathname, contentType };
}

const toBase64 = (blob) => new Promise((res, rej) => {
  const reader = new FileReader();
  reader.onload = () => res(String(reader.result).split(',')[1] || '');
  reader.onerror = rej;
  reader.readAsDataURL(blob);
});

// Upload + register ONE file on the product (append; existing media
// is always kept). onProgress(percent) is optional.
export async function uploadOneProductMedia(productId, file, onProgress) {
  const kind = mediaKindOfFile(file);
  if (!kind) throw new Error(`"${file.name}" is not a photo or video we can accept. Use JPEG, PNG, WebP, GIF, MP4, WebM or MOV.`);
  if (kind === 'video') {
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error(`"${file.name}" is over 100 MB. Please choose a smaller video.`);
    }
    const contentType = videoContentType(file);
    let registered;
    try {
      registered = await directUpload(productId, file.name, file, contentType, 'video', onProgress);
    } catch (e) {
      throw new Error(`Video upload failed for "${file.name}". Please check your connection and try again.`);
    }
    return apiFetch(`/api/products/${productId}/images`, {
      method: 'POST',
      body: JSON.stringify({ media: [registered], append: true }),
    });
  }
  const { blob, contentType } = await compressProductPhoto(file);
  if (blob.size > MAX_IMAGE_BYTES) {
    throw new Error(`"${file.name}" is too large even after compression. Please choose a smaller photo.`);
  }
  try {
    const registered = await directUpload(productId, file.name, blob, contentType, 'image', onProgress);
    return await apiFetch(`/api/products/${productId}/images`, {
      method: 'POST',
      body: JSON.stringify({ media: [registered], append: true }),
    });
  } catch (directError) {
    // Fallback: small photos can still go through the API as base64.
    if (blob.size > 3.5 * 1024 * 1024 || contentType === 'image/avif') throw directError;
    return apiFetch(`/api/products/${productId}/images`, {
      method: 'POST',
      body: JSON.stringify({
        images: [{ fileName: file.name, contentType, dataBase64: await toBase64(blob) }],
        append: true,
      }),
    });
  }
}
