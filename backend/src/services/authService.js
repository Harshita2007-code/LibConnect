import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import {
  generateRandomToken,
  hashToken,
  parseDurationMs,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';
import { getEnv } from '../config/env.js';
import { getLibrarySettings } from './settingsService.js';
import { notifyLibrarians } from './notificationService.js';
import { recordAudit } from '../utils/audit.js';

const BCRYPT_ROUNDS = 10;

async function generateMemberId(role) {
  const prefix = role === 'faculty' ? 'FAC' : role === 'librarian' ? 'LIB' : 'STU';
  const year = new Date().getFullYear();
  const count = await User.countDocuments({ role });
  let seq = count + 1;
  while (true) {
    const candidate = `${prefix}-${year}-${String(seq).padStart(3, '0')}`;
    const exists = await User.exists({ memberId: candidate });
    if (!exists) return candidate;
    seq += 1;
  }
}

async function issueSessionTokens(user) {
  const env = getEnv();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const refreshHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + parseDurationMs(env.REFRESH_TOKEN_TTL));

  await User.findByIdAndUpdate(user._id, {
    $push: {
      refreshTokens: {
        $each: [{ tokenHash: refreshHash, expiresAt }],
        $slice: -5,
      },
    },
    $set: { lastLoginAt: new Date() },
  });

  return { accessToken, refreshToken };
}

export async function registerMember({
  name,
  email,
  password,
  role,
  department,
  enrollmentNumber = '',
  employeeId = '',
}) {
  if (role === 'librarian') {
    throw new ApiError(403, 'Librarian accounts cannot be self-registered');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const settings = await getLibrarySettings();
  const isPendingFaculty = role === 'faculty' && settings.requireFacultyApproval;
  const accountStatus = isPendingFaculty ? 'pending' : 'active';
  const memberId = await generateMemberId(role);
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
    roleLabel:
      role === 'faculty'
        ? `Faculty (${department || 'Academic Department'})`
        : `Student (${department || 'General Studies'})`,
    memberId,
    department: department?.trim() || 'General Studies',
    enrollmentNumber: role === 'student' ? enrollmentNumber.trim() : '',
    employeeId: role === 'faculty' ? employeeId.trim() : '',
    accountStatus,
    maxBooksAllowed: role === 'faculty' ? settings.facultyMaxLoans : settings.studentMaxLoans,
  });

  await recordAudit({
    actorUserId: user._id,
    action: 'USER_REGISTERED',
    entityType: 'User',
    entityId: user._id,
    metadata: { role: user.role, accountStatus: user.accountStatus, memberId: user.memberId },
  });

  if (isPendingFaculty) {
    await notifyLibrarians({
      UserModel: User,
      type: 'account',
      title: `Faculty Approval Pending: ${user.name}`,
      message: `${user.name} (${user.email}, ${user.department}) registered as Faculty and awaits account activation.`,
      relatedEntityType: 'User',
      relatedEntityId: user._id,
      link: '/librarian/users',
    });

    return {
      user,
      requiresApproval: true,
      accessToken: null,
      refreshToken: null,
    };
  }

  const tokens = await issueSessionTokens(user);
  return {
    user,
    requiresApproval: false,
    ...tokens,
  };
}

export async function loginMember({ email, memberId, role, password }) {
  const query = {};
  if (email && email.trim()) {
    query.email = email.trim().toLowerCase();
  } else if (memberId && memberId.trim()) {
    query.memberId = memberId.trim().toUpperCase();
  } else {
    throw new ApiError(400, 'Email or Member ID is required');
  }

  const user = await User.findOne(query).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  if (memberId && memberId.trim() && user.memberId.toUpperCase() !== memberId.trim().toUpperCase()) {
    throw new ApiError(401, 'Invalid credentials');
  }

  if (role && user.role !== role) {
    throw new ApiError(401, 'Invalid credentials for the selected portal role');
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    throw new ApiError(401, 'Invalid credentials');
  }

  if (user.accountStatus === 'pending') {
    throw new ApiError(
      403,
      'Your faculty account is pending Librarian verification. Please check back once approved.'
    );
  }

  if (user.accountStatus === 'suspended') {
    throw new ApiError(
      403,
      'Your library account is currently suspended. Please contact the Central Library desk.'
    );
  }

  const tokens = await issueSessionTokens(user);
  const safeUser = await User.findById(user._id);
  return { user: safeUser, ...tokens };
}

export async function refreshMemberSession(rawRefreshToken) {
  if (!rawRefreshToken) {
    throw new ApiError(401, 'Refresh token missing');
  }

  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(payload.sub).select('+refreshTokens');
  if (!user || user.accountStatus !== 'active') {
    throw new ApiError(401, 'Session is no longer valid');
  }

  const incomingHash = hashToken(rawRefreshToken);
  const matched = (user.refreshTokens || []).find(
    (rt) => rt.tokenHash === incomingHash && new Date(rt.expiresAt) > new Date()
  );
  if (!matched) {
    throw new ApiError(401, 'Refresh session expired or revoked');
  }

  const env = getEnv();
  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);
  const newRefreshHash = hashToken(newRefreshToken);
  const expiresAt = new Date(Date.now() + parseDurationMs(env.REFRESH_TOKEN_TTL));

  user.refreshTokens = [
    ...(user.refreshTokens || []).filter(
      (rt) => rt.tokenHash !== incomingHash && new Date(rt.expiresAt) > new Date()
    ),
    { tokenHash: newRefreshHash, expiresAt },
  ].slice(-5);
  await user.save();

  const safeUser = await User.findById(user._id);
  return { user: safeUser, accessToken: newAccessToken, refreshToken: newRefreshToken };
}

export async function logoutMember(userId, rawRefreshToken) {
  if (!userId) return;
  if (rawRefreshToken) {
    const incomingHash = hashToken(rawRefreshToken);
    await User.findByIdAndUpdate(userId, {
      $pull: { refreshTokens: { tokenHash: incomingHash } },
    });
  } else {
    await User.findByIdAndUpdate(userId, { $set: { refreshTokens: [] } });
  }
}

export async function forgotPasswordRequest(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    return { sent: true };
  }

  const rawToken = generateRandomToken(24);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await User.findByIdAndUpdate(user._id, {
    $set: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: expiresAt,
    },
  });

  const env = getEnv();
  return {
    sent: true,
    ...(env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {}),
  };
}

export async function resetMemberPassword({ token, newPassword }) {
  const tokenHash = hashToken(token);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset token');
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  user.refreshTokens = [];
  await user.save();

  await recordAudit({
    actorUserId: user._id,
    action: 'PASSWORD_RESET',
    entityType: 'User',
    entityId: user._id,
  });

  return { success: true };
}

export async function changeMemberPassword({ userId, currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  user.refreshTokens = [];
  await user.save();

  await recordAudit({
    actorUserId: user._id,
    action: 'PASSWORD_CHANGED',
    entityType: 'User',
    entityId: user._id,
  });

  return { success: true };
}
