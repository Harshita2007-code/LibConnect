import { Loan } from '../models/Loan.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination } from '../utils/pagination.js';
import {
  issueLoan,
  renewLoan,
  returnLoan,
  settleLoanFine,
} from '../services/circulationService.js';

export const issue = asyncHandler(async (req, res) => {
  const targetUserId = req.user.role === 'librarian' ? req.body.userId || req.user._id : req.user._id;
  const loan = await issueLoan({
    targetUserId,
    bookId: req.body.bookId,
    copyId: req.body.copyId || null,
    actorUser: req.user,
  });
  res.status(201).json({ success: true, loan });
});

export const getMyLoans = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 100 });
  const filter = { userId: req.user._id };
  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }

  const [items, total] = await Promise.all([
    Loan.find(filter)
      .sort({ issuedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('bookId', 'title author isbn category coverTheme location digitalAccess'),
    Loan.countDocuments(filter),
  ]);

  res.json({
    success: true,
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const listAllLoans = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 100 });
  const filter = {};
  if (req.query.status && req.query.status !== 'All') {
    if (req.query.status === 'ActiveAndOverdue') {
      filter.status = { $in: ['Active', 'Overdue'] };
    } else {
      filter.status = req.query.status;
    }
  }
  if (req.query.userId) filter.userId = req.query.userId;

  const [items, total] = await Promise.all([
    Loan.find(filter)
      .sort({ issuedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('bookId', 'title author isbn category coverTheme location')
      .populate('userId', 'name memberId email role roleLabel department'),
    Loan.countDocuments(filter),
  ]);

  res.json({
    success: true,
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const returnBorrowedLoan = asyncHandler(async (req, res) => {
  const result = await returnLoan({
    loanId: req.params.loanId,
    condition: req.body?.condition,
    actorUser: req.user,
  });
  res.json({ success: true, ...result });
});

export const renewBorrowedLoan = asyncHandler(async (req, res) => {
  const loan = await renewLoan({
    loanId: req.params.loanId,
    actorUser: req.user,
  });
  res.json({ success: true, loan });
});

export const settleFine = asyncHandler(async (req, res) => {
  const loan = await settleLoanFine({
    loanId: req.params.loanId,
    fineStatus: req.body.fineStatus,
    note: req.body.note,
    actorUser: req.user,
  });
  res.json({ success: true, loan });
});
