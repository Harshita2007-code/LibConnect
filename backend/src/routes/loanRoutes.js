import { Router } from 'express';
import * as loanController from '../controllers/loanController.js';
import { authenticate } from '../middleware/authenticate.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/common.js';
import {
  issueLoanSchema,
  returnLoanSchema,
  settleFineSchema,
} from '../validators/circulationValidators.js';

const router = Router();

router.use(authenticate);

router.post(
  '/issue',
  authorize('librarian'),
  validate({ body: issueLoanSchema }),
  loanController.issue
);

router.post(
  '/checkout',
  authorize('student', 'faculty', 'librarian'),
  validate({ body: issueLoanSchema }),
  loanController.issue
);

router.get('/mine', loanController.getMyLoans);
router.get('/', authorize('librarian'), loanController.listAllLoans);

router.patch(
  '/:loanId/return',
  authorize('librarian'),
  validate({ params: idParamSchema('loanId'), body: returnLoanSchema }),
  loanController.returnBorrowedLoan
);

router.post(
  '/:loanId/renew',
  validate({ params: idParamSchema('loanId') }),
  loanController.renewBorrowedLoan
);

router.patch(
  '/:loanId/fine',
  authorize('librarian'),
  validate({ params: idParamSchema('loanId'), body: settleFineSchema }),
  loanController.settleFine
);

export default router;
