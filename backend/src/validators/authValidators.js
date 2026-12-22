import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.enum(['student', 'faculty']),
  department: z.string().trim().min(2).max(120).optional().default('General Studies'),
  enrollmentNumber: z.string().trim().max(60).optional().default(''),
  employeeId: z.string().trim().max(60).optional().default(''),
});

export const loginSchema = z
  .object({
    email: z.string().trim().email().optional().or(z.literal('')),
    memberId: z.string().trim().optional().or(z.literal('')),
    role: z.enum(['student', 'faculty', 'librarian']).optional(),
    password: z.string().min(1, 'Password is required'),
  })
  .refine((data) => Boolean(data.email?.trim() || data.memberId?.trim()), {
    message: 'Email or Member ID is required',
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, 'Reset token is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});
