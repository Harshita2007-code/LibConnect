import { Router } from 'express';
import * as notificationController from '../controllers/notificationController.js';
import { authenticate } from '../middleware/authenticate.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';

const router = Router();

router.use(authenticate);

router.get('/', notificationController.listMyNotifications);
router.patch('/read-all', notificationController.markAllNotificationsRead);
router.patch(
  '/:id/read',
  validate({ params: idParamSchema('id') }),
  notificationController.markNotificationRead
);

export default router;
