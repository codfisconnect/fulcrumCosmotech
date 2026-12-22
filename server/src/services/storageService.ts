import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/errorHandler.js';

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary(): void {
  if (isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
  }
}

export interface UploadedImageResult {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'mock';
}

export async function uploadProductImageBuffer(
  buffer: Buffer,
  originalName: string,
  folder = 'fulcrum-cosmetics/products'
): Promise<UploadedImageResult> {
  if (!isCloudinaryConfigured()) {
    if (env.isProduction) {
      throw new HttpError(500, 'Image storage is not configured on the server.');
    }
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '');
    const publicId = `${folder}/dev-${Date.now()}-${safeName}`;
    return {
      url: `https://res.cloudinary.com/demo/image/upload/${publicId}`,
      publicId,
      provider: 'mock',
    };
  }

  configureCloudinary();

  return new Promise<UploadedImageResult>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new HttpError(502, 'Cloudinary upload failed.'));
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          provider: 'cloudinary',
        });
      }
    );
    stream.end(buffer);
  });
}

export async function deleteCloudinaryImage(publicId: string | null | undefined): Promise<void> {
  if (!publicId || !isCloudinaryConfigured()) {
    return;
  }

  configureCloudinary();
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
}

export interface UploadedVerificationDocument {
  storageKey: string;
  provider: 'cloudinary' | 'mock';
}

export async function uploadVerificationDocumentBuffer(
  buffer: Buffer,
  originalName: string
): Promise<UploadedVerificationDocument> {
  if (!isCloudinaryConfigured()) {
    if (env.isProduction) {
      throw new HttpError(500, 'Secure document storage is not configured on the server.');
    }
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '');
    return { storageKey: 'fulcrum-cosmetics/verification/dev-' + Date.now() + '-' + safeName, provider: 'mock' };
  }

  configureCloudinary();
  return new Promise<UploadedVerificationDocument>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'fulcrum-cosmetics/doctor-verification',
        resource_type: 'raw',
        type: 'authenticated',
        access_mode: 'authenticated',
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new HttpError(502, 'Secure document upload failed.'));
          return;
        }
        resolve({ storageKey: result.public_id, provider: 'cloudinary' });
      }
    );
    stream.end(buffer);
  });
}

export function getVerificationDocumentDeliveryUrl(storageKey: string): string {
  if (!isCloudinaryConfigured() || storageKey.includes('/dev-')) {
    throw new HttpError(404, 'Stored document is unavailable.');
  }
  configureCloudinary();
  return cloudinary.url(storageKey, {
    resource_type: 'raw',
    type: 'authenticated',
    sign_url: true,
    secure: true,
    flags: 'attachment',
  });
}
