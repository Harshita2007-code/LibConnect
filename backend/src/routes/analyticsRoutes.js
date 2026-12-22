import { Router } from 'express';
import * as analyticsController from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

router.use(authenticate, authorize('librarian'));

router.get('/overview', analyticsController.overview);
router.get('/borrowing', analyticsController.borrowingTrends);
router.get('/popular-books', analyticsController.popularBooks);

export default router;
