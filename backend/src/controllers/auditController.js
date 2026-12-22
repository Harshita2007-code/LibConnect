import { AuditLog } from '../models/AuditLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination } from '../utils/pagination.js';

export const listAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, { defaultLimit: 25, maxLimit: 100 });
  const filter = {};
  if (req.query.entityType) filter.entityType = String(req.query.entityType);
  if (req.query.action) filter.action = String(req.query.action);

  const [items, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('actorUserId', 'name memberId role')
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  res.json({
    success: true,
    items: items.map((row) => ({
      id: String(row._id),
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      metadata: row.metadata || {},
      createdAt: row.createdAt,
      actor: row.actorUserId
        ? {
            id: String(row.actorUserId._id),
            name: row.actorUserId.name,
            memberId: row.actorUserId.memberId,
            role: row.actorUserId.role,
          }
        : null,
    })),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});
