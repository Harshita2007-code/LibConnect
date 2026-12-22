import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { verifyAccessToken } from '../utils/tokens.js';

function extractAccessToken(req) {
  if (req.cookies?.libconnect_access) {
    return req.cookies.libconnect_access;
  }
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function authenticate(req, _res, next) {
  try {
    const token = extractAccessToken(req);
    if (!token) {
      return next(new ApiError(401, 'Authentication required'));
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      return next(new ApiError(401, 'Invalid or expired access token'));
    }

    const user = await User.findById(payload.sub);
    if (!user) {
      return next(new ApiError(401, 'Account no longer exists'));
    }

    if (user.accountStatus === 'suspended') {
      return next(new ApiError(403, 'Account is suspended. Contact the library administration.'));
    }

    if (user.accountStatus === 'pending') {
      return next(new ApiError(403, 'Account is pending librarian approval.'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export async function optionalAuthenticate(req, _res, next) {
  try {
    const token = extractAccessToken(req);
    if (!token) {
      return next();
    }
    try {
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub);
      if (user && user.accountStatus === 'active') {
        req.user = user;
      }
    } catch {
      // Ignore invalid optional token
    }
    return next();
  } catch (err) {
    return next(err);
  }
}
