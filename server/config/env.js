import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jansamasya',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'jansamasya-dev-only-secret-change-in-production-32ch'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || ''
  },
  maxUploadSizeMb: Number(process.env.MAX_UPLOAD_FILE_SIZE_MB) || 5,
  escalationCronEnabled: process.env.ESCALATION_CRON_ENABLED !== 'false',
  escalationCheckIntervalMs: Number(process.env.ESCALATION_CHECK_INTERVAL_MS) || 60000
};

if (env.nodeEnv === 'production' && !env.jwtSecret) {
  throw new Error('FATAL: JWT_SECRET must be defined in production.');
}

export default env;
