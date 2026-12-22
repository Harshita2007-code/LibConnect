import { z } from 'zod';
import { objectIdSchema } from './common.js';

export const createRequestSchema = z.object({
  bookId: objectIdSchema.optional(),
  title: z.string().trim().min(2, 'Book title is required').max(240),
  author: z.string().trim().max(240).optional(),
  subject: z.string().trim().min(1).max(120).optional(),
  isbn: z.string().trim().max(40).optional(),
  reason: z.string().trim().min(3, 'Reason is required').max(1000),
  urgency: z.enum(['Low', 'Medium', 'High']).optional(),
});

export const reviewRequestSchema = z.object({
  status: z.enum(['Pending', 'Under Review', 'Approved', 'Rejected', 'Fulfilled']),
  reviewNote: z.string().trim().max(1000).optional(),
});

export const issueLoanSchema = z.object({
  userId: objectIdSchema.optional(),
  bookId: objectIdSchema,
  copyId: objectIdSchema.optional().nullable(),
});

export const returnLoanSchema = z.object({
  condition: z.enum(['New', 'Good', 'Fair', 'Damaged']).optional(),
});

export const settleFineSchema = z.object({
  fineStatus: z.enum(['paid', 'waived']),
  note: z.string().trim().max(400).optional(),
});

export const createReservationSchema = z.object({
  bookId: objectIdSchema,
});
