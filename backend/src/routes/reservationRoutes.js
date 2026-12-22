import { Router } from 'express';
import * as reservationController from '../controllers/reservationController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import { createReservationSchema } from '../validators/circulationValidators.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('faculty', 'student', 'librarian'),
  validate({ body: createReservationSchema }),
  reservationController.placeReservation
);
router.get('/mine', reservationController.getMyReservations);
router.get('/', authorize('librarian'), reservationController.listAllReservations);
router.patch(
  '/:reservationId/cancel',
  validate({ params: idParamSchema('reservationId') }),
  reservationController.cancel
);
router.post(
  '/book/:bookId/allocate',
  authorize('librarian'),
  validate({ params: idParamSchema('bookId') }),
  reservationController.allocateNext
);

export default router;
