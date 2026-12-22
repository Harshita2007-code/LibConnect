import { AuditLog } from '../models/AuditLog.js';

export async function recordAudit({ actorUserId = null, action, entityType, entityId = '', metadata = {} }) {
  try {
    await AuditLog.create({
      actorUserId,
      action,
      entityType,
      entityId: entityId ? String(entityId) : '',
      metadata,
    });
  } catch {
    // Audit logging must not break operational requests if non-critical, though errors are swallowed safely
  }
}
