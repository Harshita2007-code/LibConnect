import { BookRequest } from '../models/BookRequest.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination } from '../utils/pagination.js';
import { createNotification, notifyLibrarians } from '../services/notificationService.js';
import { recordAudit } from '../utils/audit.js';

export const createBookRequest = asyncHandler(async (req, res) => {
  const duplicate = await BookRequest.findOne({
    userId: req.user._id,
    title: { $regex: `^${req.body.title.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    status: { $in: ['Pending', 'Under Review'] },
  });
  if (duplicate) {
    throw new ApiError(409, `You already have an open request for "${req.body.title}"`);
  }

  const request = await BookRequest.create({
    userId: req.user._id,
    bookId: req.body.bookId || null,
    title: req.body.title,
    author: req.body.author || 'Unknown / Any Standard Edition',
    subject: req.body.subject || 'Computer Science',
    isbn: req.body.isbn || '',
    reason: req.body.reason,
    urgency: req.body.urgency || 'Medium',
    status: 'Pending',
  });

  await notifyLibrarians({
    UserModel: User,
    type: 'request',
    title: `New Book Request: ${request.title}`,
    message: `${req.user.name} (${req.user.roleLabel}) requested "${request.title}".`,
    relatedEntityType: 'BookRequest',
    relatedEntityId: request._id,
    link: '/librarian/requests',
  });

  res.status(201).json({ success: true, request });
});

export const getMyBookRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 100 });
  const [items, total] = await Promise.all([
    BookRequest.find({ userId: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    BookRequest.countDocuments({ userId: req.user._id }),
  ]);

  res.json({
    success: true,
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const listAllBookRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 50, maxLimit: 100 });
  const filter = {};
  if (req.query.status && req.query.status !== 'All') {
    filter.status = req.query.status;
  }

  const [items, total] = await Promise.all([
    BookRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('userId', 'name memberId role roleLabel email department'),
    BookRequest.countDocuments(filter),
  ]);

  res.json({
    success: true,
    items,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

export const reviewBookRequest = asyncHandler(async (req, res) => {
  const request = await BookRequest.findById(req.params.requestId);
  if (!request) {
    throw new ApiError(404, 'Book request not found');
  }

  request.status = req.body.status;
  if (req.body.reviewNote !== undefined) {
    request.reviewNote = req.body.reviewNote;
  }
  request.reviewedBy = req.user._id;
  request.reviewedAt = new Date();
  await request.save();

  const requester = await User.findById(request.userId);
  if (requester) {
    await createNotification({
      userId: requester._id,
      roleTarget: requester.role === 'faculty' ? 'faculty' : 'student',
      type: 'request',
      title: `Book Request ${request.status}: "${request.title}"`,
      message: request.reviewNote
        ? `Librarian note: ${request.reviewNote}`
        : `Your acquisition request status is now ${request.status}.`,
      relatedEntityType: 'BookRequest',
      relatedEntityId: request._id,
      link: requester.role === 'faculty' ? '/faculty/requests' : '/student/requests',
    });
  }

  await recordAudit({
    actorUserId: req.user._id,
    action: 'BOOK_REQUEST_REVIEWED',
    entityType: 'BookRequest',
    entityId: request._id,
    metadata: { status: request.status },
  });

  res.json({ success: true, request });
});
