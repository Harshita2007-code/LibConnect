import { Reservation } from '../models/Reservation.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination } from '../utils/pagination.js';
import {
  allocateNextReservation,
  cancelReservation,
  createReservation,
} from '../services/reservationService.js';

export const placeReservation = asyncHandler(async (req, res) => {
  const reservation = await createReservation({
    bookId: req.body.bookId,
    userId: req.user._id,
  });
  res.status(201).json({ success: true, reservation });
});

export const getMyReservations = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 100 });
  const [items, total] = await Promise.all([
    Reservation.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('bookId', 'title author isbn category coverTheme location'),
    Reservation.countDocuments({ userId: req.user._id }),
  ]);

  res.json({
    success: true,
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const listAllReservations = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 100 });
  const filter = {};
  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }

  const [items, total] = await Promise.all([
    Reservation.find(filter)
      .sort({ status: 1, queuePosition: 1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .populate('bookId', 'title author isbn category location')
      .populate('userId', 'name memberId email role roleLabel'),
    Reservation.countDocuments(filter),
  ]);

  res.json({
    success: true,
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const cancel = asyncHandler(async (req, res) => {
  const reservation = await cancelReservation({
    reservationId: req.params.reservationId,
    actorUser: req.user,
  });
  res.json({ success: true, reservation });
});

export const allocateNext = asyncHandler(async (req, res) => {
  const reservation = await allocateNextReservation({
    bookId: req.params.bookId,
    actorUser: req.user,
  });
  res.json({ success: true, reservation });
});
