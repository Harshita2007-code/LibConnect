import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import {
  updateUserProfileSchema,
  updateUserStatusSchema,
} from '../validators/engagementValidators.js';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getMyProfile);
router.patch('/me', validate({ body: updateUserProfileSchema }), userController.updateMyProfile);

router.get('/', authorize('librarian'), userController.listUsers);
router.get('/:userId', validate({ params: idParamSchema('userId') }), userController.getUserProfile);
router.patch(
  '/:userId',
  validate({ params: idParamSchema('userId'), body: updateUserProfileSchema }),
  userController.updateUserById
);
router.patch(
  '/:userId/status',
  authorize('librarian'),
  validate({ params: idParamSchema('userId'), body: updateUserStatusSchema }),
  userController.updateUserStatus
);

export default router;
