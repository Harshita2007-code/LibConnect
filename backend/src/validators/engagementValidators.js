import { z } from 'zod';
import { objectIdSchema } from './common.js';

export const updateUserProfileSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  department: z.string().trim().min(2).max(120).optional(),
  yearlyGoal: z.coerce.number().int().min(1).max(200).optional(),
  subscriptionPlan: z.enum(['free', 'plus']).optional(),
  subscriptionBillingCycle: z.enum(['monthly', 'yearly']).optional(),
});

export const updateUserStatusSchema = z.object({
  accountStatus: z.enum(['pending', 'active', 'suspended']),
});

export const announcementSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(200),
  body: z.string().trim().min(2, 'Body is required').max(2000).optional(),
  content: z.string().trim().min(2).max(2000).optional(),
  category: z.string().trim().max(80).optional(),
  audience: z.enum(['all', 'faculty', 'student']).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
  pinned: z.boolean().optional(),
  publishAt: z.string().optional(),
  expiresAt: z.string().nullable().optional(),
});

export const updateSettingsSchema = z.object({
  studentLoanDays: z.coerce.number().int().min(1).max(90).optional(),
  facultyLoanDays: z.coerce.number().int().min(1).max(180).optional(),
  studentMaxLoans: z.coerce.number().int().min(1).max(25).optional(),
  facultyMaxLoans: z.coerce.number().int().min(1).max(50).optional(),
  maxRenewals: z.coerce.number().int().min(0).max(10).optional(),
  renewalExtensionDays: z.coerce.number().int().min(1).max(30).optional(),
  reservationHoldHours: z.coerce.number().int().min(6).max(240).optional(),
  overdueFinePerDayPaise: z.coerce.number().int().min(0).optional(),
  overdueFinePerDay: z.coerce.number().min(0).optional(),
  fineGraceDays: z.coerce.number().int().min(0).max(30).optional(),
  maxFinePaise: z.coerce.number().int().min(0).optional(),
  requireFacultyApproval: z.boolean().optional(),
  libraryName: z.string().trim().min(2).max(200).optional(),
  contactEmail: z.string().trim().email().optional(),
  openingHours: z.string().trim().min(2).max(200).optional(),
});

export const createReadingListSchema = z.object({
  name: z.string().trim().min(1, 'List name is required').max(140),
  description: z.string().trim().max(500).optional(),
  visibility: z.enum(['private', 'course']).optional(),
});

export const updateReadingListSchema = z.object({
  name: z.string().trim().min(1).max(140).optional(),
  description: z.string().trim().max(500).optional(),
  visibility: z.enum(['private', 'course']).optional(),
  toggleBookId: objectIdSchema.optional(),
  bookIds: z.array(objectIdSchema).optional(),
});

export const readingProgressSchema = z.object({
  bookId: objectIdSchema,
  currentChapterIndex: z.coerce.number().int().min(0).optional(),
  progressPercent: z.coerce.number().min(0).max(100).optional(),
  lastLocation: z.string().max(200).optional(),
  status: z.enum(['Unread', 'Reading', 'Completed']).optional(),
  fontSize: z.coerce.number().int().min(12).max(32).optional(),
  toggleBookmark: z
    .object({
      chapterIndex: z.coerce.number().int().min(0),
      chapterTitle: z.string().trim().min(1),
      snippet: z.string().trim().max(400).optional(),
    })
    .optional(),
});

export const studyNoteSchema = z.object({
  bookId: objectIdSchema,
  chapterTitle: z.string().trim().max(200).optional(),
  title: z.string().trim().min(1, 'Note title is required').max(200),
  content: z.string().trim().min(1, 'Note content is required').max(5000),
  tags: z.union([z.string(), z.array(z.string())]).optional(),
  isPinned: z.boolean().optional(),
});

export const flashcardSchema = z.object({
  bookId: objectIdSchema,
  chapter: z.string().trim().max(200).optional(),
  front: z.string().trim().min(1).max(1000),
  back: z.string().trim().min(1).max(2000),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).optional(),
});

export const quizAttemptSchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0)),
});
