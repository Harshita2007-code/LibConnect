import { Announcement } from '../models/Announcement.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordAudit } from '../utils/audit.js';

export const listAnnouncements = asyncHandler(async (req, res) => {
  const now = new Date();
  let filter = {};

  if (req.user.role === 'librarian') {
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }
  } else {
    const allowedAudience = req.user.role === 'faculty' ? ['all', 'faculty'] : ['all', 'student'];
    filter = {
      status: 'published',
      audience: { $in: allowedAudience },
      publishAt: { $lte: now },
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
    };
  }

  const items = await Announcement.find(filter).sort({ pinned: -1, createdAt: -1 });
  res.json({ success: true, items });
});

export const createAnnouncement = asyncHandler(async (req, res) => {
  const body = req.body.body || req.body.content;
  if (!body || !body.trim()) {
    throw new ApiError(400, 'Announcement body is required');
  }

  const announcement = await Announcement.create({
    title: req.body.title,
    body: body.trim(),
    category: req.body.category || 'General',
    audience: req.body.audience || 'all',
    status: req.body.status || 'published',
    pinned: Boolean(req.body.pinned),
    publishAt: req.body.publishAt ? new Date(req.body.publishAt) : new Date(),
    expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : null,
    createdBy: req.user._id,
    authorName: `${req.user.name}, Library Administration`,
  });

  await recordAudit({
    actorUserId: req.user._id,
    action: 'ANNOUNCEMENT_CREATED',
    entityType: 'Announcement',
    entityId: announcement._id,
    metadata: { audience: announcement.audience, status: announcement.status },
  });

  res.status(201).json({ success: true, announcement });
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found');
  }

  if (req.body.title !== undefined) announcement.title = req.body.title;
  if (req.body.body !== undefined || req.body.content !== undefined) {
    announcement.body = (req.body.body || req.body.content).trim();
  }
  if (req.body.category !== undefined) announcement.category = req.body.category;
  if (req.body.audience !== undefined) announcement.audience = req.body.audience;
  if (req.body.status !== undefined) announcement.status = req.body.status;
  if (req.body.pinned !== undefined) announcement.pinned = Boolean(req.body.pinned);
  if (req.body.publishAt !== undefined) announcement.publishAt = new Date(req.body.publishAt);
  if (req.body.expiresAt !== undefined) {
    announcement.expiresAt = req.body.expiresAt ? new Date(req.body.expiresAt) : null;
  }

  await announcement.save();

  await recordAudit({
    actorUserId: req.user._id,
    action: 'ANNOUNCEMENT_UPDATED',
    entityType: 'Announcement',
    entityId: announcement._id,
    metadata: { status: announcement.status },
  });

  res.json({ success: true, announcement });
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findByIdAndDelete(req.params.id);
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found');
  }

  await recordAudit({
    actorUserId: req.user._id,
    action: 'ANNOUNCEMENT_DELETED',
    entityType: 'Announcement',
    entityId: announcement._id,
  });

  res.json({ success: true, message: 'Announcement deleted' });
});
