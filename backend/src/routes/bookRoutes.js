import { Router } from 'express';
import * as bookController from '../controllers/bookController.js';
import { authenticate, optionalAuthenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { uploadCoverMiddleware, verifyCoverImage, removeUploadOnError } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import {
  addCopySchema,
  createBookSchema,
  updateBookSchema,
  updateCopySchema,
} from '../validators/bookValidators.js';

const router = Router();

router.get('/', optionalAuthenticate, bookController.getBooks);
router.get(
  '/:bookId',
  optionalAuthenticate,
  validate({ params: idParamSchema('bookId') }),
  bookController.getBook
);

router.post(
  '/',
  authenticate,
  authorize('librarian'),
  uploadCoverMiddleware.single('coverImage'),
  verifyCoverImage,
  validate({ body: createBookSchema }),
  bookController.createBookRecord,
  removeUploadOnError
);

router.patch(
  '/:bookId',
  authenticate,
  authorize('librarian'),
  validate({ params: idParamSchema('bookId') }),
  uploadCoverMiddleware.single('coverImage'),
  verifyCoverImage,
  validate({ body: updateBookSchema }),
  bookController.updateBookRecord,
  removeUploadOnError
);

router.delete(
  '/:bookId',
  authenticate,
  authorize('librarian'),
  validate({ params: idParamSchema('bookId') }),
  bookController.archiveBookRecord
);

router.get(
  '/:bookId/copies',
  authenticate,
  authorize('librarian'),
  validate({ params: idParamSchema('bookId') }),
  bookController.getCopiesForBook
);

router.post(
  '/:bookId/copies',
  authenticate,
  authorize('librarian'),
  validate({ params: idParamSchema('bookId'), body: addCopySchema }),
  bookController.createCopyForBook
);

export const copyRouter = Router();
copyRouter.patch(
  '/:copyId',
  authenticate,
  authorize('librarian'),
  validate({ params: idParamSchema('copyId'), body: updateCopySchema }),
  bookController.patchCopy
);

export default router;
