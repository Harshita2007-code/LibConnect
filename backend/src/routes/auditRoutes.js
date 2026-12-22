import { Router } from 'express';
import * as auditController from '../controllers/auditController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';

const router = Router();

// Librarian-only, read-only view of administrative activity.
router.get('/', authenticate, authorize('librarian'), auditController.listAuditLogs);

export default router;
