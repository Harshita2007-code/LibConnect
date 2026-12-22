import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { getEnv } from '../config/env.js';
import { ApiError } from '../utils/apiError.js';

const env = getEnv();
const coverUploadDir = path.join(env.backendRoot, 'uploads', 'covers');
fs.mkdirSync(coverUploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, coverUploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.png';
    cb(null, `cover-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const uploadCoverMiddleware = multer({
  storage,
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimes.has(file.mimetype)) {
      return cb(new ApiError(400, 'Only JPEG, PNG, and WebP cover images are allowed'));
    }
    return cb(null, true);
  },
});

function looksLikeAllowedImage(header) {
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng = header.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp =
    header.subarray(0, 4).toString('latin1') === 'RIFF' &&
    header.subarray(8, 12).toString('latin1') === 'WEBP';
  return isJpeg || isPng || isWebp;
}

/**
 * Runs after multer. The browser-declared MIME type can be faked, so check the
 * file's real first bytes and delete anything that is not a JPEG, PNG or WebP.
 */
export function verifyCoverImage(req, _res, next) {
  const file = req.file;
  if (!file) return next();
  try {
    const fd = fs.openSync(file.path, 'r');
    const header = Buffer.alloc(12);
    fs.readSync(fd, header, 0, 12, 0);
    fs.closeSync(fd);
    if (!looksLikeAllowedImage(header)) {
      fs.unlinkSync(file.path);
      return next(new ApiError(400, 'The uploaded file is not a valid JPEG, PNG or WebP image'));
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Route-level error handler: if the request failed after multer saved a file
 * (validation error, duplicate ISBN, ...), delete that file so it is not orphaned.
 */
export function removeUploadOnError(err, req, _res, next) {
  if (req.file?.path) {
    try {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    } catch {
      // best effort only
    }
  }
  next(err);
}
