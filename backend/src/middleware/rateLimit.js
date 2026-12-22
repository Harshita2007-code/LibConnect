import rateLimit from 'express-rate-limit';

// Limits are per IP address per 15 minutes. Campus networks often share one IP
// between many people, so both values can be tuned from the environment.
function limitFromEnv(name, fallback) {
  const value = Number.parseInt(process.env[name] ?? '', 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: limitFromEnv('AUTH_RATE_LIMIT_MAX', 40),
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: limitFromEnv('API_RATE_LIMIT_MAX', 1500),
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    success: false,
    message: 'Too many requests. Please slow down and try again shortly.',
  },
});
