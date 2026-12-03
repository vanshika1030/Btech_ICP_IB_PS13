import 'dotenv/config';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const config = {
  port: Number(process.env.PORT || 4000),
  appUrl: process.env.APP_URL || 'http://127.0.0.1:5173',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dearly',
  jwtSecret: process.env.JWT_SECRET || randomBytes(48).toString('hex'),
  secure: process.env.COOKIE_SECURE === 'true',
  storage: process.env.MEDIA_STORAGE || 'local',
  uploads: path.join(ROOT, '.data', 'uploads'),
};
if (
  config.storage === 'cloudinary' &&
  !['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].every(
    (k) => process.env[k],
  )
) {
  throw new Error(
    'Cloudinary mode requires CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.',
  );
}
