import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(backendRoot, '.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  JWT_ACCESS_SECRET: z.string().min(16, 'JWT_ACCESS_SECRET must be at least 16 characters'),
  JWT_REFRESH_SECRET: z.string().min(16, 'JWT_REFRESH_SECRET must be at least 16 characters'),
  ACCESS_TOKEN_TTL: z.string().default('15m'),
  REFRESH_TOKEN_TTL: z.string().default('7d'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  MAX_UPLOAD_MB: z.coerce.number().positive().default(5),
  // Set to 'false' on all but one instance when running several API servers.
  SCHEDULER_ENABLED: z
    .string()
    .optional()
    .transform((v) => v !== 'false'),
}).superRefine((env, ctx) => {
  // Extra safety net: a production server must not start with development settings.
  if (env.NODE_ENV !== 'production') return;
  const problem = (path, message) => ctx.addIssue({ code: 'custom', path: [path], message });

  if (!env.COOKIE_SECURE) problem('COOKIE_SECURE', 'must be "true" in production (HTTPS only cookies)');
  if (env.COOKIE_SAME_SITE === 'none' && !env.COOKIE_SECURE) {
    problem('COOKIE_SAME_SITE', '"none" requires COOKIE_SECURE=true');
  }
  if (/localhost|127\.0\.0\.1/.test(env.FRONTEND_URL)) {
    problem('FRONTEND_URL', 'must be the real frontend address in production, not localhost');
  }
  const weak = /change[_-]?me|replace[_-]?with|example|placeholder|your[_-]?secret|test_|secret_key/i;
  for (const key of ['JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET']) {
    if (env[key].length < 32) problem(key, 'must be at least 32 characters in production');
    if (weak.test(env[key])) problem(key, 'looks like a placeholder; generate a random secret');
  }
  if (env.JWT_ACCESS_SECRET === env.JWT_REFRESH_SECRET) {
    problem('JWT_REFRESH_SECRET', 'must differ from JWT_ACCESS_SECRET');
  }
});

export function loadEnv(overrides = {}) {
  const raw = {
    NODE_ENV: process.env.NODE_ENV,
    PORT: process.env.PORT,
    MONGODB_URI: process.env.MONGODB_URI,
    FRONTEND_URL: process.env.FRONTEND_URL,
    JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
    ACCESS_TOKEN_TTL: process.env.ACCESS_TOKEN_TTL,
    REFRESH_TOKEN_TTL: process.env.REFRESH_TOKEN_TTL,
    COOKIE_SECURE: process.env.COOKIE_SECURE,
    COOKIE_SAME_SITE: process.env.COOKIE_SAME_SITE,
    MAX_UPLOAD_MB: process.env.MAX_UPLOAD_MB,
    SCHEDULER_ENABLED: process.env.SCHEDULER_ENABLED,
    ...overrides,
  };

  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid backend environment configuration: ${details}`);
  }

  return {
    ...parsed.data,
    backendRoot,
    frontendOrigins: parsed.data.FRONTEND_URL.split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  };
}

let cachedEnv = null;

export function getEnv() {
  if (!cachedEnv) {
    cachedEnv = loadEnv();
  }
  return cachedEnv;
}
