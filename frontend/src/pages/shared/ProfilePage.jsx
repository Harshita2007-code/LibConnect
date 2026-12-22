import React, { useState } from 'react';
import { UserCircle2, KeyRound, Target, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function ProfilePage() {
  const { currentUser, loanPolicy, updateProfile, changePassword, addToast } = useLibrary();

  const [name, setName] = useState(currentUser?.name || '');
  const [department, setDepartment] = useState(currentUser?.department || '');
  const [yearlyGoal, setYearlyGoal] = useState(currentUser?.yearlyGoal || 12);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSavingProfile(true);
    await updateProfile({
      name: name.trim(),
      department: department.trim(),
      yearlyGoal: Number(yearlyGoal) || 12,
    });
    setSavingProfile(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      await changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordSuccess('Password updated successfully.');
      addToast('Password Changed', 'success');
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setSavingPassword(false);
    }
  };

  const roleLoanDays =
    currentUser?.role === 'faculty' ? loanPolicy.facultyLoanDays : loanPolicy.studentLoanDays;

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#1B3B2B] text-[#B87D4B] flex items-center justify-center font-serif text-xl font-bold shrink-0">
            {currentUser?.avatarInitials || 'U'}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#DCE6DD] text-[#1B3B2B] dark:bg-[#234B37] dark:text-[#8BA88E]">
                {currentUser?.role}
              </span>
              <span className="text-xs font-mono text-[#5C7463] dark:text-[#A3B8A8]">
                {currentUser?.memberId}
              </span>
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#1B3B2B] dark:text-white mt-1">
              {currentUser?.name}
            </h1>
            <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8]">
              {currentUser?.email} • {currentUser?.department}
            </p>
          </div>
        </div>

        <div className="px-4 py-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-semibold text-[#1B3B2B] dark:text-white">
            <ShieldCheck className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E]" />
            <span>Account Status: {currentUser?.accountStatus || 'active'}</span>
          </div>
          <p className="text-[#5C7463] dark:text-[#A3B8A8]">
            Borrowing Limit: <strong>{currentUser?.maxBooksAllowed}</strong> books • Loan Period:{' '}
            <strong>{roleLoanDays} days</strong>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-6">
          <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white mb-4 flex items-center gap-2">
            <UserCircle2 className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E]" />
            Personal Details &amp; Reading Target
          </h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B3B2B] dark:text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B3B2B] dark:text-slate-300 mb-1">
                Department / Discipline
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B3B2B] dark:text-slate-300 mb-1 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#B87D4B]" />
                Yearly Reading Goal (Books)
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={yearlyGoal}
                onChange={(e) => setYearlyGoal(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 rounded-xl bg-[#2B5B43] hover:bg-[#1B3B2B] disabled:opacity-60 text-white text-xs font-bold transition-colors"
            >
              {savingProfile ? 'Saving…' : 'Save Profile Changes'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-6">
          <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white mb-4 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#B87D4B]" />
            Change Password
          </h2>

          {passwordError && (
            <div className="mb-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}
          {passwordSuccess && (
            <div className="mb-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{passwordSuccess}</span>
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B3B2B] dark:text-slate-300 mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B3B2B] dark:text-slate-300 mb-1">
                New Password (min 6 characters)
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B3B2B] dark:text-slate-300 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#244537] text-sm font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={savingPassword}
              className="px-5 py-2.5 rounded-xl bg-[#B87D4B] hover:bg-[#C68B59] disabled:opacity-60 text-white text-xs font-bold transition-colors"
            >
              {savingPassword ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
