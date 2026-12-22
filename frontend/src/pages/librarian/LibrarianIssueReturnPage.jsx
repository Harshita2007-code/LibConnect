import React, { useState, useMemo } from 'react';
import {
  ArrowLeftRight,
  UserCheck,
  BookOpen,
  CheckCircle2,
  Search,
  RefreshCw,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function LibrarianIssueReturnPage() {
  const {
    users,
    books,
    loans,
    loanPolicy,
    borrowBook,
    returnLoan,
    renewLoan,
  } = useLibrary();

  const patrons = users.filter((u) => u.role !== 'librarian');

  const [selectedUserId, setSelectedUserId] = useState(patrons[0]?.id || 'usr-1');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [selectedCopyId, setSelectedCopyId] = useState('');
  const [loanFilter, setLoanFilter] = useState('ActiveAndOverdue'); // 'ActiveAndOverdue' | 'Overdue' | 'Returned' | 'All'
  const [searchQuery, setSearchQuery] = useState('');

  const selectedPatron = patrons.find((u) => u.id === selectedUserId) || patrons[0];
  const selectedBook = books.find((b) => b.id === selectedBookId) || books[0];

  const availableCopiesForSelectedBook = useMemo(
    () => (selectedBook?.copies || []).filter((c) => c.status === 'Available'),
    [selectedBook]
  );

  const patronActiveLoansCount = loans.filter(
    (l) =>
      l.userId === selectedPatron?.id &&
      (l.status === 'Active' || l.status === 'Overdue')
  ).length;

  const policyDays =
    selectedPatron?.role === 'faculty'
      ? loanPolicy.facultyLoanDays
      : loanPolicy.studentLoanDays;

  const computedDueDate = useMemo(() => {
    const due = new Date(Date.now() + policyDays * 24 * 60 * 60 * 1000);
    return due.toISOString().split('T')[0];
  }, [policyDays]);
  const todayLabel = new Date().toISOString().split('T')[0];

  const handleIssueBook = (e) => {
    e.preventDefault();
    if (!selectedPatron || !selectedBook) return;
    const copyIdToUse =
      selectedCopyId || availableCopiesForSelectedBook[0]?.copyId || null;
    borrowBook(selectedBook.id, selectedPatron.id, copyIdToUse);
    setSelectedCopyId('');
  };

  const filteredLoans = useMemo(() => {
    return loans.filter((l) => {
      if (
        loanFilter === 'ActiveAndOverdue' &&
        l.status !== 'Active' &&
        l.status !== 'Overdue'
      ) {
        return false;
      }
      if (loanFilter === 'Overdue' && l.status !== 'Overdue') return false;
      if (loanFilter === 'Returned' && l.status !== 'Returned') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const book = books.find((b) => b.id === l.bookId);
        const user = users.find((u) => u.id === l.userId);
        const matchBook = book?.title.toLowerCase().includes(q);
        const matchUser =
          user?.name.toLowerCase().includes(q) ||
          user?.memberId.toLowerCase().includes(q);
        const matchAcc = l.accessionNumber.toLowerCase().includes(q);
        if (!matchBook && !matchUser && !matchAcc) return false;
      }
      return true;
    });
  }, [loans, loanFilter, searchQuery, books, users]);

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Circulation Desk 1
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Issue & Return Desk
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          Issue available physical copies to eligible students and faculty, process returns, and view full circulation history.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Cols: Issue Physical Copy Form */}
        <div className="lg:col-span-5 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Issue Physical Copy
          </h2>

          <form onSubmit={handleIssueBook} className="space-y-4">
            {/* Step 1: Select Student / Faculty */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                1. Select Student / Faculty Member
              </label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
              >
                {patrons.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.memberId}) — {u.roleLabel}
                  </option>
                ))}
              </select>

              <div className="mt-2 p-3 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">
                  Active Loans: <strong>{patronActiveLoansCount}</strong> /{' '}
                  {selectedPatron?.maxBooksAllowed}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    patronActiveLoansCount < selectedPatron?.maxBooksAllowed
                      ? 'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {patronActiveLoansCount < selectedPatron?.maxBooksAllowed
                    ? '✓ Eligible to Borrow'
                    : 'Limit Reached'}
                </span>
              </div>
            </div>

            {/* Step 2: Select Book */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                2. Select Book Title
              </label>
              <select
                value={selectedBook?.id || ''}
                onChange={(e) => {
                  setSelectedBookId(e.target.value);
                  setSelectedCopyId('');
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
              >
                {books.map((b) => {
                  const availCount = b.copies.filter(
                    (c) => c.status === 'Available'
                  ).length;
                  return (
                    <option key={b.id} value={b.id}>
                      {b.title} ({availCount} Avail / {b.copies.length} Total)
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Step 3: Select Available Physical Copy */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                3. Select Physical Copy (Accession Number)
              </label>
              {availableCopiesForSelectedBook.length === 0 ? (
                <div className="p-3 rounded-xl bg-pastel-peach/60 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-300">
                  No Available copies on shelf for "{selectedBook?.title}". Process a return or choose another title.
                </div>
              ) : (
                <select
                  value={
                    selectedCopyId || availableCopiesForSelectedBook[0]?.copyId
                  }
                  onChange={(e) => setSelectedCopyId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono font-semibold text-slate-900 dark:text-white"
                >
                  {availableCopiesForSelectedBook.map((cp) => (
                    <option key={cp.copyId} value={cp.copyId}>
                      {cp.accessionNumber} — Condition: {cp.condition} ({selectedBook.location.rack})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Policy Due Date Preview */}
            <div className="p-3.5 rounded-xl bg-pastel-blue/50 dark:bg-sky-950/40 border border-blue-200/70 dark:border-sky-800/60 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">Issue Date:</span>
                <strong className="text-slate-900 dark:text-white">{todayLabel}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">
                  Loan Policy ({selectedPatron?.role}):
                </span>
                <strong className="text-slate-900 dark:text-white">
                  {policyDays} Days
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">
                  Assigned Due Date:
                </span>
                <strong className="text-indigo-600 dark:text-indigo-400">
                  {computedDueDate}
                </strong>
              </div>
            </div>

            <button
              type="submit"
              disabled={availableCopiesForSelectedBook.length === 0}
              className="w-full py-3 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white shadow-xs transition-colors"
            >
              Issue Physical Copy Now
            </button>
          </form>
        </div>

        {/* Right 7 Cols: Return Desk & Loan History */}
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Return Desk & Circulation Log ({filteredLoans.length})
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'ActiveAndOverdue', label: 'Active & Overdue' },
                { id: 'Overdue', label: 'Overdue Only' },
                { id: 'Returned', label: 'Returned History' },
                { id: 'All', label: 'All Loans' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setLoanFilter(t.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    loanFilter === t.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search inside loans */}
          <div className="relative mb-4">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter loans by student name, member ID, book title, or accession number..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="py-2.5 px-3">Book & Accession</th>
                  <th className="py-2.5 px-3">Member</th>
                  <th className="py-2.5 px-3">Issue / Due</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredLoans.map((loan) => {
                  const book = books.find((b) => b.id === loan.bookId);
                  const user = users.find((u) => u.id === loan.userId);
                  return (
                    <tr key={loan.id}>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-900 dark:text-white line-clamp-1">
                          {book?.title}
                        </p>
                        <span className="font-mono text-[11px] text-slate-500">
                          {loan.accessionNumber}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {user?.name}
                        </p>
                        <span className="text-[10px] text-slate-400">
                          {user?.memberId}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        <div>Out: {loan.issueDate}</div>
                        <div className="font-semibold">Due: {loan.dueDate}</div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            loan.status === 'Overdue'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : loan.status === 'Active'
                              ? 'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {loan.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {loan.status !== 'Returned' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => renewLoan(loan.id)}
                              className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-[#F5F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                            >
                              Renew
                            </button>
                            <button
                              onClick={() => returnLoan(loan.id)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              Return
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            Returned {loan.returnDate}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
