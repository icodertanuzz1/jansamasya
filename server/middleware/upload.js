import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import env from '../config/env.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { AppError } from '../utils/errors.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
const ALLOWED_DATA_TYPES = [
  'text/csv',
  'application/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/json',
  'text/plain'
];

export const mediaUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxUploadSizeMb * 1024 * 1024,
    files: 6
  },
  fileFilter: (_req, file, cb) => {
    if (file.fieldname === 'photos' || file.fieldname === 'evidencePhotos') {
      if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
      return cb(new AppError('Only JPEG, PNG, and WebP images are permitted', 400));
    }
    if (file.fieldname === 'video') {
      if (ALLOWED_VIDEO_TYPES.includes(file.mimetype)) return cb(null, true);
      return cb(new AppError('Only MP4 and WebM videos are permitted', 400));
    }
    cb(new AppError(`Unsupported upload field: ${file.fieldname}`, 400));
  }
});

export const datasetUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024,
    files: 1
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.csv', '.xlsx', '.json'].includes(ext) || ALLOWED_DATA_TYPES.includes(file.mimetype)) {
      return cb(null, true);
    }
    cb(new AppError('Only CSV, XLSX, and JSON dataset files are permitted', 400));
  }
});

export async function storeMediaFile(file, folder = 'jansamasya/complaints') {
  if (!file) return null;

  if (isCloudinaryConfigured) {
    const resourceType = file.mimetype.startsWith('video/') ? 'video' : 'image';
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: resourceType },
        (error, uploaded) => {
          if (error) reject(error);
          else resolve(uploaded);
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      storageProvider: 'cloudinary'
    };
  }

  const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
  const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  const targetPath = path.join(uploadsDir, safeName);
  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${safeName}`,
    publicId: safeName,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    storageProvider: 'local'
  };
}
