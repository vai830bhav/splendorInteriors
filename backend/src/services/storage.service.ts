import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from '../config/env.js';

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
  });
}

export interface UploadedImageResult {
  url: string;
  provider: 'cloudinary' | 'local';
  publicId?: string;
}

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

export async function saveProductImage(file: Express.Multer.File): Promise<UploadedImageResult> {
  if (isCloudinaryConfigured) {
    const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'splendor-interiors/products',
          resource_type: 'image',
        },
        (error, res) => {
          if (error || !res) {
            reject(error || new Error('Cloudinary upload failed'));
          } else {
            resolve({ secure_url: res.secure_url, public_id: res.public_id });
          }
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      provider: 'cloudinary',
      publicId: result.public_id,
    };
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
  const fullPath = path.join(UPLOAD_DIR, fileName);
  await fs.writeFile(fullPath, file.buffer);

  return {
    url: `${env.backendPublicUrl.replace(/\/$/, '')}/uploads/${fileName}`,
    provider: 'local',
  };
}
