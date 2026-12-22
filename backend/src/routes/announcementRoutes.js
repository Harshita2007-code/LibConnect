import { Router } from 'express';
import * as announcementController from '../controllers/announcementController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import { announcementSchema } from '../validators/engagementValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', announcementController.listAnnouncements);
router.post(
  '/',
  authorize('librarian'),
  validate({ body: announcementSchema }),
  announcementController.createAnnouncement
);
router.patch(
  '/:id',
  authorize('librarian'),
  validate({ params: idParamSchema('id'), body: announcementSchema.partial() }),
  announcementController.updateAnnouncement
);
router.delete(
  '/:id',
  authorize('librarian'),
  validate({ params: idParamSchema('id') }),
  announcementController.deleteAnnouncement
);

export default router;
