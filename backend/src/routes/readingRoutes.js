import { Router } from 'express';
import { z } from 'zod';
import * as readingController from '../controllers/readingController.js';
import * as readingListController from '../controllers/readingListController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import {
  flashcardSchema,
  quizAttemptSchema,
  readingProgressSchema,
  createReadingListSchema,
  updateReadingListSchema,
  studyNoteSchema,
} from '../validators/engagementValidators.js';

export const readingProgressRouter = Router();
readingProgressRouter.use(authenticate);
readingProgressRouter.get('/', readingController.getMyAllReadingProgress);
readingProgressRouter.get(
  '/:bookId',
  validate({ params: idParamSchema('bookId') }),
  readingController.getReadingProgressForBook
);
readingProgressRouter.post(
  '/',
  validate({ body: readingProgressSchema }),
  readingController.upsertReadingProgress
);

export const digitalBookRouter = Router();
digitalBookRouter.use(authenticate);
digitalBookRouter.post(
  '/:bookId/access',
  validate({ params: idParamSchema('bookId') }),
  readingController.requestDigitalBookAccess
);

export const studyMateRouter = Router();
studyMateRouter.use(authenticate);
studyMateRouter.get('/notes', readingController.listMyNotes);
studyMateRouter.post(
  '/notes',
  validate({ body: studyNoteSchema }),
  readingController.createNote
);
studyMateRouter.patch(
  '/notes/:id',
  validate({ params: idParamSchema('id'), body: studyNoteSchema.partial() }),
  readingController.updateNote
);
studyMateRouter.delete(
  '/notes/:id',
  validate({ params: idParamSchema('id') }),
  readingController.deleteNote
);

studyMateRouter.get('/flashcards', readingController.listFlashcards);
studyMateRouter.post(
  '/flashcards',
  validate({ body: flashcardSchema }),
  readingController.createFlashcard
);
studyMateRouter.patch(
  '/flashcards/:id',
  validate({
    params: idParamSchema('id'),
    body: z.object({ status: z.enum(['unseen', 'understood', 'needs_revision']) }),
  }),
  readingController.updateFlashcardStatus
);

studyMateRouter.get('/quizzes', readingController.listQuizzes);
studyMateRouter.post(
  '/quizzes/:quizId/attempt',
  validate({ params: idParamSchema('quizId'), body: quizAttemptSchema }),
  readingController.submitQuizAttempt
);


export const readingListRouter = Router();

readingListRouter.use(authenticate);

readingListRouter.get('/', readingListController.getMyReadingLists);

readingListRouter.post(
  '/',
  validate({ body: createReadingListSchema }),
  readingListController.createReadingList
);

readingListRouter.patch(
  '/:id',
  validate({
    params: idParamSchema('id'),
    body: updateReadingListSchema,
  }),
  readingListController.updateReadingList
);

readingListRouter.delete(
  '/:id',
  validate({ params: idParamSchema('id') }),
  readingListController.deleteReadingList
);