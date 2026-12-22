import { Router } from 'express';
import * as settingsController from '../controllers/settingsController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { updateSettingsSchema } from '../validators/engagementValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', settingsController.getSettings);
router.patch(
  '/',
  authorize('librarian'),
  validate({ body: updateSettingsSchema }),
  settingsController.patchSettings
);
router.post('/maintenance', authorize('librarian'), settingsController.runMaintenance);

export default router;
