import React, { useEffect, useState } from 'react';
import { Settings, Sun, Moon, RefreshCw, History } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import { auditService } from '../../services/libraryServices';

const INPUT_CLASS =
  'w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold';
const LABEL_CLASS = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1';

// Number fields: [key, label, min, max]
const NUMBER_FIELDS = [
  ['studentLoanDays', 'Student Loan Period (Days)', 1, 90],
  ['facultyLoanDays', 'Faculty Loan Period (Days)', 1, 180],
  ['studentMaxLoans', 'Student Maximum Active Loans', 1, 25],
  ['facultyMaxLoans', 'Faculty Maximum Active Loans', 1, 50],
  ['maxRenewals', 'Maximum Renewals Per Loan', 0, 10],
  ['renewalExtensionDays', 'Days Added Per Renewal', 1, 30],
  ['reservationHoldHours', 'Reservation Pickup Window (Hours)', 6, 240],
  ['fineGraceDays', 'Fine Grace Period (Days)', 0, 30],
];

function policyToForm(policy) {
  return {
    ...policy,
    overdueFinePerDay: String(policy.overdueFinePerDay ?? 0),
    maxFine: String(((policy.maxFinePaise ?? 50000) / 100).toFixed(2)),
    libraryName: policy.libraryName || '',
    contactEmail: policy.contactEmail || '',
    openingHours: policy.openingHours || '',
    requireFacultyApproval: policy.requireFacultyApproval !== false,
  };
}

export default function LibrarianSettingsPage() {
  const { theme, toggleTheme, loanPolicy, saveLoanPolicy, runMaintenance, addToast } = useLibrary();

  const [form, setForm] = useState(() => policyToForm(loanPolicy));
  const [saving, setSaving] = useState(false);
  const [runningJobs, setRunningJobs] = useState(false);
  const [activity, setActivity] = useState({ loading: true, error: '', items: [] });

  const loadActivity = async () => {
    setActivity((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const res = await auditService.list({ limit: 12 });
      setActivity({ loading: false, error: '', items: res.items || [] });
    } catch (err) {
      setActivity({ loading: false, error: err.message, items: [] });
    }
  };

  useEffect(() => {
    loadActivity();
  }, []);

  // Keep the form in sync once the server settings finish loading.
  useEffect(() => {
    setForm(policyToForm(loanPolicy));
  }, [loanPolicy]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSavePolicy = async (e) => {
    e.preventDefault();

    for (const [key, label, min, max] of NUMBER_FIELDS) {
      const n = Number(form[key]);
      if (!Number.isInteger(n) || n < min || n > max) {
        addToast('Check the form', 'error', `${label} must be a whole number between ${min} and ${max}.`);
        return;
      }
    }
    const finePerDay = Number(form.overdueFinePerDay);
    const maxFine = Number(form.maxFine);
    if (!(finePerDay >= 0) || !(maxFine >= 0)) {
      addToast('Check the form', 'error', 'Fine amounts must be zero or more.');
      return;
    }
    if (!form.libraryName.trim() || !form.openingHours.trim()) {
      addToast('Check the form', 'error', 'Library name and opening hours are required.');
      return;
    }

    const payload = {
      overdueFinePerDayPaise: Math.round(finePerDay * 100),
      maxFinePaise: Math.round(maxFine * 100),
      requireFacultyApproval: Boolean(form.requireFacultyApproval),
      libraryName: form.libraryName.trim(),
      contactEmail: form.contactEmail.trim(),
      openingHours: form.openingHours.trim(),
    };
    NUMBER_FIELDS.forEach(([key]) => {
      payload[key] = Number(form[key]);
    });
    if (!payload.contactEmail) delete payload.contactEmail;

    setSaving(true);
    await saveLoanPolicy(payload); // shows its own success / error toast
    setSaving(false);
    loadActivity();
  };

  const handleRunMaintenance = async () => {
    setRunningJobs(true);
    await runMaintenance();
    setRunningJobs(false);
    loadActivity();
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          System Configuration
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Library Policy & Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          Configure loan periods, limits, renewals, fines and reservation rules. Changes apply to new
          loans and are recorded in the audit log.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Circulation, Fines & Queue Policy
          </h2>

          <form onSubmit={handleSavePolicy} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {NUMBER_FIELDS.map(([key, label, min, max]) => (
                <div key={key}>
                  <label htmlFor={`set-${key}`} className={LABEL_CLASS}>
                    {label}
                  </label>
                  <input
                    id={`set-${key}`}
                    type="number"
                    min={min}
                    max={max}
                    step={1}
                    value={form[key] ?? ''}
                    onChange={(e) => setField(key, e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              ))}

              <div>
                <label htmlFor="set-fine" className={LABEL_CLASS}>
                  Overdue Fine Per Day (₹)
                </label>
                <input
                  id="set-fine"
                  type="number"
                  min={0}
                  step="0.5"
                  value={form.overdueFinePerDay}
                  onChange={(e) => setField('overdueFinePerDay', e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="set-maxfine" className={LABEL_CLASS}>
                  Maximum Fine Per Loan (₹)
                </label>
                <input
                  id="set-maxfine"
                  type="number"
                  min={0}
                  step="1"
                  value={form.maxFine}
                  onChange={(e) => setField('maxFine', e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.requireFacultyApproval}
                onChange={(e) => setField('requireFacultyApproval', e.target.checked)}
                className="rounded border-slate-300"
              />
              Faculty accounts need Librarian approval before first sign-in
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200/80 dark:border-slate-700">
              <div className="sm:col-span-2">
                <label htmlFor="set-name" className={LABEL_CLASS}>
                  Library Name
                </label>
                <input
                  id="set-name"
                  type="text"
                  maxLength={200}
                  value={form.libraryName}
                  onChange={(e) => setField('libraryName', e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="set-email" className={LABEL_CLASS}>
                  Contact Email
                </label>
                <input
                  id="set-email"
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) => setField('contactEmail', e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="set-hours" className={LABEL_CLASS}>
                  Opening Hours
                </label>
                <input
                  id="set-hours"
                  type="text"
                  maxLength={200}
                  value={form.openingHours}
                  onChange={(e) => setField('openingHours', e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
              Application Appearance
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Switch between warm off-white Light Mode and high-contrast charcoal Dark Mode.
            </p>
            <button
              onClick={toggleTheme}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 flex items-center justify-center gap-2"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  Currently Dark Mode — Switch to Light Theme
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  Currently Light Mode — Switch to Dark Theme
                </>
              )}
            </button>
          </div>

          <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Run Library Maintenance
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
              Marks overdue loans, sends due-date reminders and expires uncollected reservation holds.
              This also runs automatically in the background; running it again is safe.
            </p>
            <button
              onClick={handleRunMaintenance}
              disabled={runningJobs}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white disabled:opacity-60"
            >
              {runningJobs ? 'Running…' : 'Run Maintenance Now'}
            </button>
          </div>

          <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Recent Administrative Activity
              </h3>
              <button
                type="button"
                onClick={loadActivity}
                className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Refresh
              </button>
            </div>
            {activity.loading ? (
              <p className="text-xs text-slate-500">Loading activity…</p>
            ) : activity.error ? (
              <p className="text-xs text-rose-600 dark:text-rose-400">{activity.error}</p>
            ) : activity.items.length === 0 ? (
              <p className="text-xs text-slate-500">No administrative activity recorded yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {activity.items.map((row) => (
                  <li
                    key={row.id}
                    className="text-xs border-b border-slate-200/70 dark:border-slate-700/70 pb-2 last:border-0 last:pb-0"
                  >
                    <p className="font-semibold text-slate-800 dark:text-slate-100 capitalize">
                      {row.action.replace(/_/g, ' ').toLowerCase()}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {row.actor ? `${row.actor.name} (${row.actor.memberId || row.actor.role})` : 'System'}
                      {' • '}
                      {new Date(row.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
