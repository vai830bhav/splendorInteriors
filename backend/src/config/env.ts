import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret = process.env.JWT_SECRET || '';

if (nodeEnv === 'production' && jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production.');
}

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '');
}

const rawOrigins = [
  process.env.FRONTEND_URL || '',
  process.env.CORS_ORIGINS || '',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://splendor-interiors-frontend.onrender.com',
  'https://splendor-interiors-docker-frontend.onrender.com',
]
  .join(',')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = Array.from(new Set(rawOrigins));
const configuredFrontendOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);
const primaryFrontendUrl =
  configuredFrontendOrigins.find((o) => !o.includes('*') && o.startsWith('https://')) ||
  configuredFrontendOrigins.find((o) => !o.includes('*')) ||
  allowedOrigins.find((o) => !o.includes('*') && o.startsWith('https://')) ||
  allowedOrigins.find((o) => !o.includes('*')) ||
  'http://localhost:5173';

export const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  primaryFrontendUrl,
  allowedOrigins,
  allowVercelPreviews: process.env.CORS_ALLOW_VERCEL_PREVIEWS === 'true',
  backendPublicUrl: normalizeOrigin(process.env.BACKEND_PUBLIC_URL || 'http://localhost:5000'),
  mongodbUri: process.env.MONGODB_URI?.trim() || 'mongodb://127.0.0.1:27017/splendor_interiors',
  jwtSecret: jwtSecret || 'dev-only-insecure-secret-replace-before-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieSecret: process.env.COOKIE_SECRET || 'dev-cookie-secret-replace',
  googleClientId: process.env.GOOGLE_CLIENT_ID?.trim() || '',
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME?.trim() || '',
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY?.trim() || '',
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET?.trim() || '',
};

export const isCloudinaryConfigured = Boolean(
  env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret
);
