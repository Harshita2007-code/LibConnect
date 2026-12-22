import { Router } from 'express';
import * as requestController from '../controllers/requestController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import { createRequestSchema, reviewRequestSchema } from '../validators/circulationValidators.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('faculty', 'student', 'librarian'),
  validate({ body: createRequestSchema }),
  requestController.createBookRequest
);
router.get('/mine', requestController.getMyBookRequests);
router.get('/', authorize('librarian'), requestController.listAllBookRequests);
router.patch(
  '/:requestId/review',
  authorize('librarian'),
  validate({ params: idParamSchema('requestId'), body: reviewRequestSchema }),
  requestController.reviewBookRequest
);

export default router;
