import { LibrarySetting } from '../models/LibrarySetting.js';
import { recordAudit } from '../utils/audit.js';

export async function getLibrarySettings() {
  let settings = await LibrarySetting.findOne({ key: 'default' });
  if (!settings) {
    settings = await LibrarySetting.create({ key: 'default' });
  }
  return settings;
}

export async function updateLibrarySettings(updates, actorUserId) {
  const allowed = {};
  const numericFields = [
    'studentLoanDays',
    'facultyLoanDays',
    'studentMaxLoans',
    'facultyMaxLoans',
    'maxRenewals',
    'renewalExtensionDays',
    'reservationHoldHours',
    'overdueFinePerDayPaise',
    'fineGraceDays',
    'maxFinePaise',
  ];

  for (const field of numericFields) {
    if (updates[field] !== undefined) {
      allowed[field] = Number(updates[field]);
    }
  }

  if (updates.overdueFinePerDay !== undefined && updates.overdueFinePerDayPaise === undefined) {
    allowed.overdueFinePerDayPaise = Math.round(Number(updates.overdueFinePerDay) * 100);
  }

  for (const boolField of ['requireFacultyApproval']) {
    if (updates[boolField] !== undefined) {
      allowed[boolField] = Boolean(updates[boolField]);
    }
  }

  for (const strField of ['libraryName', 'contactEmail', 'openingHours']) {
    if (updates[strField] !== undefined) {
      allowed[strField] = String(updates[strField]).trim();
    }
  }

  allowed.updatedBy = actorUserId;

  const settings = await LibrarySetting.findOneAndUpdate(
    { key: 'default' },
    { $set: allowed },
    { new: true, upsert: true, runValidators: true }
  );

  await recordAudit({
    actorUserId,
    action: 'SETTINGS_UPDATED',
    entityType: 'LibrarySetting',
    entityId: settings._id,
    metadata: allowed,
  });

  return settings;
}

export function computeFinePaise(dueAt, referenceDate, settings) {
  const dueMs = new Date(dueAt).getTime();
  const refMs = new Date(referenceDate).getTime();
  if (Number.isNaN(dueMs) || Number.isNaN(refMs) || refMs <= dueMs) {
    return 0;
  }

  const msPerDay = 24 * 60 * 60 * 1000;
  const overdueDays = Math.floor((refMs - dueMs) / msPerDay);
  const graceDays = settings?.fineGraceDays ?? 0;
  const chargeableDays = Math.max(0, overdueDays - graceDays);
  if (chargeableDays <= 0) return 0;

  const perDayPaise = settings?.overdueFinePerDayPaise ?? 500;
  const rawFine = chargeableDays * perDayPaise;
  const maxFine = settings?.maxFinePaise ?? 50000;
  return maxFine > 0 ? Math.min(rawFine, maxFine) : rawFine;
}
