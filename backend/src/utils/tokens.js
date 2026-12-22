import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function generateRandomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

export function signAccessToken(user) {
  const env = getEnv();
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      memberId: user.memberId,
    },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.ACCESS_TOKEN_TTL }
  );
}

export function signRefreshToken(user) {
  const env = getEnv();
  return jwt.sign(
    {
      sub: user._id.toString(),
      type: 'refresh',
      jti: crypto.randomUUID(),
    },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.REFRESH_TOKEN_TTL }
  );
}

export function verifyAccessToken(token) {
  const env = getEnv();
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
}

export function verifyRefreshToken(token) {
  const env = getEnv();
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

export function parseDurationMs(ttlString, fallbackMs = 7 * 24 * 60 * 60 * 1000) {
  const match = /^(\d+)([smhd])$/.exec(String(ttlString || '').trim());
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * (multipliers[unit] || 1000);
}

export function setAuthCookies(res, accessToken, refreshToken) {
  const env = getEnv();
  const baseOptions = {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: '/',
  };

  res.cookie('libconnect_access', accessToken, {
    ...baseOptions,
    maxAge: parseDurationMs(env.ACCESS_TOKEN_TTL, 15 * 60 * 1000),
  });

  if (refreshToken) {
    res.cookie('libconnect_refresh', refreshToken, {
      ...baseOptions,
      maxAge: parseDurationMs(env.REFRESH_TOKEN_TTL, 7 * 24 * 60 * 60 * 1000),
    });
  }
}

export function clearAuthCookies(res) {
  const env = getEnv();
  const baseOptions = {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    path: '/',
  };
  res.clearCookie('libconnect_access', baseOptions);
  res.clearCookie('libconnect_refresh', baseOptions);
}
