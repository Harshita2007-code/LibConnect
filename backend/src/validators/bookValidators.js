import { z } from 'zod';

export const createBookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(240),
  subtitle: z.string().trim().max(300).optional(),
  author: z.string().trim().min(1, 'Author is required').max(240),
  isbn: z.string().trim().max(40).optional(),
  description: z.string().trim().max(4000).optional(),
  category: z.string().trim().min(1).max(100).optional(),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).optional(),
  publisher: z.string().trim().max(160).optional(),
  publishedYear: z.coerce.number().int().min(1400).max(2100).optional(),
  edition: z.string().trim().max(80).optional(),
  pages: z.coerce.number().int().min(1).max(20000).optional(),
  language: z.string().trim().max(60).optional(),
  subjects: z.union([z.string(), z.array(z.string())]).optional(),
  floor: z.string().trim().max(60).optional(),
  section: z.string().trim().max(120).optional(),
  rack: z.string().trim().max(60).optional(),
  shelf: z.string().trim().max(60).optional(),
  callNumber: z.string().trim().max(60).optional(),
  initialAccession: z.string().trim().max(60).optional(),
  hasDigital: z.boolean().optional(),
  accessType: z
    .enum(['None', 'Public Domain', 'University Licensed', 'LibConnect Plus', 'Faculty Only'])
    .optional(),
  facultyOnly: z.boolean().optional(),
  location: z
    .object({
      floor: z.string().optional(),
      section: z.string().optional(),
      rack: z.string().optional(),
      shelf: z.string().optional(),
      callNumber: z.string().optional(),
    })
    .optional(),
  digitalAccess: z
    .object({
      hasDigital: z.boolean().optional(),
      accessType: z
        .enum(['None', 'Public Domain', 'University Licensed', 'LibConnect Plus', 'Faculty Only'])
        .optional(),
      licenseNote: z.string().optional(),
      estimatedReadHours: z.coerce.number().optional(),
      facultyOnly: z.boolean().optional(),
    })
    .optional(),
  chapters: z
    .array(
      z.object({
        number: z.coerce.number().int().min(1),
        title: z.string().trim().min(1),
        readTime: z.string().optional(),
        content: z.array(z.string()).default([]),
      })
    )
    .optional(),
});

export const updateBookSchema = createBookSchema.partial().extend({
  status: z.enum(['active', 'archived']).optional(),
});

export const addCopySchema = z.object({
  accessionNumber: z.string().trim().max(60).optional(), // blank = server assigns the next number
  condition: z.enum(['New', 'Good', 'Fair', 'Damaged']).optional(),
  notes: z.string().trim().max(300).optional(),
  location: z.string().trim().max(120).optional(),
});

export const updateCopySchema = z.object({
  status: z.enum(['Available', 'Issued', 'Reserved', 'Maintenance', 'Damaged', 'Lost']).optional(),
  condition: z.enum(['New', 'Good', 'Fair', 'Damaged']).optional(),
  notes: z.string().trim().max(300).optional(),
  location: z.string().trim().max(120).optional(),
});
