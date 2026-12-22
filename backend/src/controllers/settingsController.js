import { asyncHandler } from '../utils/asyncHandler.js';
import { getLibrarySettings, updateLibrarySettings } from '../services/settingsService.js';
import { runMaintenanceTick } from '../services/scheduledJobsService.js';

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await getLibrarySettings();
  if (req.user?.role === 'librarian') {
    return res.json({ success: true, settings });
  }
  const s = settings.toJSON();
  return res.json({
    success: true,
    settings: {
      studentLoanDays: s.studentLoanDays,
      facultyLoanDays: s.facultyLoanDays,
      studentMaxLoans: s.studentMaxLoans,
      facultyMaxLoans: s.facultyMaxLoans,
      maxRenewals: s.maxRenewals,
      renewalExtensionDays: s.renewalExtensionDays,
      reservationHoldHours: s.reservationHoldHours,
      overdueFinePerDay: s.overdueFinePerDay,
      libraryName: s.libraryName,
      contactEmail: s.contactEmail,
      openingHours: s.openingHours,
    },
  });
});

export const patchSettings = asyncHandler(async (req, res) => {
  const settings = await updateLibrarySettings(req.body, req.user._id);
  res.json({ success: true, settings });
});

export const runMaintenance = asyncHandler(async (_req, res) => {
  const summary = await runMaintenanceTick();
  res.json({ success: true, summary });
});
