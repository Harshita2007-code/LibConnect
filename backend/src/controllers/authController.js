import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookies, setAuthCookies } from '../utils/tokens.js';
import {
  changeMemberPassword,
  forgotPasswordRequest,
  loginMember,
  logoutMember,
  refreshMemberSession,
  registerMember,
  resetMemberPassword,
} from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const result = await registerMember(req.body);
  if (result.accessToken && result.refreshToken) {
    setAuthCookies(res, result.accessToken, result.refreshToken);
  }
  res.status(201).json({
    success: true,
    requiresApproval: result.requiresApproval,
    user: result.user,
    accessToken: result.accessToken,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await loginMember(req.body);
  setAuthCookies(res, accessToken, refreshToken);
  res.json({
    success: true,
    user,
    accessToken,
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const rawRefresh = req.cookies?.libconnect_refresh || req.body?.refreshToken;
  const { user, accessToken, refreshToken } = await refreshMemberSession(rawRefresh);
  setAuthCookies(res, accessToken, refreshToken);
  res.json({
    success: true,
    user,
    accessToken,
  });
});

export const logout = asyncHandler(async (req, res) => {
  const rawRefresh = req.cookies?.libconnect_refresh;
  await logoutMember(req.user?._id, rawRefresh);
  clearAuthCookies(res);
  res.json({ success: true, message: 'Logged out successfully' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await forgotPasswordRequest(req.body.email);
  res.json({
    success: true,
    message: 'If an account matches that email, password reset instructions have been generated.',
    ...result,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  await resetMemberPassword(req.body);
  clearAuthCookies(res);
  res.json({ success: true, message: 'Password has been reset successfully. Please sign in.' });
});

export const changePassword = asyncHandler(async (req, res) => {
  await changeMemberPassword({
    userId: req.user._id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });
  clearAuthCookies(res);
  res.json({ success: true, message: 'Password updated successfully. Please sign in again.' });
});
