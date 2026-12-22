import React, { useState } from 'react';
import {
  Users,
  Search,
  UserCheck,
  UserX,
  ShieldCheck,
  BookMarked,
  Clock,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function LibrarianUsersPage() {
  const {
    users,
    loans,
    reservations,
    updateUserStatus,
    currentUser,
  } = useLibrary();

  const [statusFilter, setStatusFilter] = useState('All');
  const [busyUserId, setBusyUserId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredUsers = users.filter((u) => {
    if (statusFilter !== 'All' && (u.accountStatus || 'active') !== statusFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.memberId || '').toLowerCase().includes(q) ||
      (u.department || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q)
    );
  });

  const pendingCount = users.filter((u) => u.accountStatus === 'pending').length;

  const changeStatus = async (user, nextStatus) => {
    const verb =
      nextStatus === 'suspended' ? 'suspend' : user.accountStatus === 'pending' ? 'approve' : 'reactivate';
    if (!window.confirm(`Are you sure you want to ${verb} ${user.name}'s account?`)) return;
    setBusyUserId(user.id);
    try {
      await updateUserStatus(user.id, nextStatus);
    } finally {
      setBusyUserId('');
    }
  };

  const statusBadge = (status) => {
    if (status === 'pending')
      return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
    if (status === 'suspended')
      return 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300';
    return 'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300';
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Member Directory
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Student, Faculty & Staff User Management
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          View member borrowing privileges, active loan counts, overdue items, and approve, suspend or reactivate member accounts.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {['All', 'active', 'pending', 'suspended'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${
                statusFilter === st
                  ? 'bg-[#2B5B43] text-white border-[#2B5B43]'
                  : 'bg-[#F5F3EE] dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {st === 'All' ? 'All members' : st === 'pending' ? `Pending approval (${pendingCount})` : st[0].toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>

        <div className="mt-4 relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search member by name, ID (STU-2024-089), or department..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
          />
        </div>
      </div>

      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 uppercase tracking-wider text-[11px]">
              <th className="py-3 px-3">Member Profile</th>
              <th className="py-3 px-3">Role & Department</th>
              <th className="py-3 px-3">Active Loans / Limit</th>
              <th className="py-3 px-3">Queue Reservations</th>
              <th className="py-3 px-3">Standing</th>
              <th className="py-3 px-3 text-right">Account Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredUsers.map((user) => {
              const userLoans = loans.filter(
                (l) =>
                  l.userId === user.id &&
                  (l.status === 'Active' || l.status === 'Overdue')
              );
              const overdueCount = userLoans.filter(
                (l) => l.status === 'Overdue'
              ).length;
              const userRes = reservations.filter(
                (r) =>
                  r.userId === user.id &&
                  (r.status === 'Waiting' || r.status === 'Ready for Pickup')
              ).length;

              return (
                <tr key={user.id}>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs ${user.avatarColor}`}
                      >
                        {user.avatarInitials}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">
                          {user.name}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {user.memberId} • {user.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-3">
                    <p className="font-semibold text-indigo-600 dark:text-indigo-400">
                      {user.roleLabel}
                    </p>
                    <p className="text-[11px] text-slate-500">{user.department}</p>
                  </td>

                  <td className="py-3.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                    {userLoans.length} / {user.maxBooksAllowed} Books
                  </td>

                  <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                    {userRes} Active
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="flex flex-col items-start gap-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${statusBadge(
                          user.accountStatus || 'active'
                        )}`}
                      >
                        {user.accountStatus || 'active'}
                      </span>
                      {overdueCount > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                          {overdueCount} Overdue
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-right">
                    {user.id === currentUser?.id || user.role === 'librarian' ? (
                      <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Library staff
                      </span>
                    ) : (user.accountStatus || 'active') === 'active' ? (
                      <button
                        type="button"
                        disabled={busyUserId === user.id}
                        onClick={() => changeStatus(user, 'suspended')}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-rose-400 text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <UserX className="w-3.5 h-3.5 text-rose-600" />
                        Suspend
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyUserId === user.id}
                        onClick={() => changeStatus(user, 'active')}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        {user.accountStatus === 'pending' ? 'Approve' : 'Reactivate'}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
