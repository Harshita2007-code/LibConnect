import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PackageSearch,
  CheckCircle2,
  BookMarked,
  AlertTriangle,
  Clock,
  FilePlus2,
  ArrowRight,
  ArrowLeftRight,
  BarChart3,
  Flame,
  Plus,
  TrendingUp,
  Users,
  Sparkles,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

export default function LibrarianOverview() {
  const {
    currentUser,
    books,
    users,
    loans,
    reservations,
    bookRequests,
    libraryMetrics,
    getBookStats,
    returnLoan,
    processNextReservationInQueue,
    addPhysicalCopy,
    updateBookRequestStatus,
  } = useLibrary();

  const navigate = useNavigate();
  const [demandFilter, setDemandFilter] = useState('all'); // 'all' | 'shortage' | 'requested'

  const activeAndOverdueLoans = loans
    .filter((l) => l.status === 'Active' || l.status === 'Overdue')
    .slice(0, 6);

  const pendingReservations = reservations.filter(
    (r) => r.status === 'Waiting' || r.status === 'Ready for Pickup'
  );

  const openRequests = bookRequests.filter(
    (r) => r.status === 'Pending' || r.status === 'Under Review'
  );

  // Compute Demanding Books list ranked by queue size, shortage (0 copies left), and active loans
  const demandingBooks = useMemo(() => {
    return books
      .map((book) => {
        const stats = getBookStats(book);
        const queueItems = reservations.filter(
          (r) =>
            r.bookId === book.id &&
            (r.status === 'Waiting' || r.status === 'Ready for Pickup')
        );
        const activeBookLoans = loans.filter(
          (l) =>
            l.bookId === book.id &&
            (l.status === 'Active' || l.status === 'Overdue')
        );
        const utilizationPct = Math.round(
          ((stats.totalCopies - stats.availableCopies) /
            Math.max(1, stats.totalCopies)) *
            100
        );
        const demandScore =
          queueItems.length * 40 +
          (stats.availableCopies === 0 ? 50 : 0) +
          activeBookLoans.length * 18 +
          utilizationPct * 0.3;

        return {
          book,
          stats,
          queueCount: queueItems.length,
          activeLoansCount: activeBookLoans.length,
          utilizationPct,
          demandScore,
          isShortage: stats.availableCopies === 0 || queueItems.length > 0,
        };
      })
      .sort((a, b) => b.demandScore - a.demandScore);
  }, [books, reservations, loans, getBookStats]);

  const displayedDemandingBooks = useMemo(() => {
    if (demandFilter === 'shortage') {
      return demandingBooks.filter((item) => item.stats.availableCopies === 0 || item.queueCount > 0);
    }
    return demandingBooks.slice(0, 6);
  }, [demandingBooks, demandFilter]);

  const handleQuickAddCopy = (book) => {
    addPhysicalCopy(book.id, {
      condition: 'New',
      notes: 'Added from Librarian Demanding Books Radar',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-200">
              Librarian Operations Desk
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              ID: {currentUser.memberId} • {currentUser.department}
            </span>
          </div>
          <h1 className="mt-2.5 leading-tight">
            <span className="block font-sans text-base sm:text-lg font-semibold text-[#6E8B74] dark:text-[#8BA88E]">
              Good Morning,
            </span>
            <span className="block font-serif text-2xl sm:text-4xl font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mt-0.5">
              {currentUser.name}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
            Central Library Operations &amp; Circulation Overview — all metrics are calculated live from the shared catalogue and high-demand radar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/librarian/issue-return"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors"
          >
            <ArrowLeftRight className="w-4 h-4" />
            Issue / Return Desk
          </Link>
          <Link
            to="/librarian/inventory"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#F5F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
          >
            <PackageSearch className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Manage Inventory
          </Link>
        </div>
      </div>

      {/* 6 Operational Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* 1. Total Physical Copies */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Copies
            </span>
            <div className="w-8 h-8 rounded-xl bg-pastel-blue dark:bg-sky-950 text-blue-700 dark:text-sky-300 flex items-center justify-center">
              <PackageSearch className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {libraryMetrics.totalPhysicalCopies}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Across {libraryMetrics.totalTitles} book titles
          </p>
        </div>

        {/* 2. Available Copies */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Available Copies
            </span>
            <div className="w-8 h-8 rounded-xl bg-pastel-mint dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">
            {libraryMetrics.availableCopies}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Ready on library shelves
          </p>
        </div>

        {/* 3. Issued Copies */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Issued Copies
            </span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
              <BookMarked className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {libraryMetrics.issuedCopies}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Checked out to members
          </p>
        </div>

        {/* 4. Overdue Loans */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Overdue Loans
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-2">
            {libraryMetrics.overdueLoansCount}
          </p>
          <Link
            to="/librarian/issue-return"
            className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-1 block"
          >
            Process returns →
          </Link>
        </div>

        {/* 5. Pending Reservations */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Pending Queue
            </span>
            <div className="w-8 h-8 rounded-xl bg-pastel-lavender dark:bg-violet-950 text-violet-700 dark:text-violet-300 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {libraryMetrics.pendingReservationsCount}
          </p>
          <Link
            to="/librarian/reservations"
            className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-1 block"
          >
            Manage FIFO queue →
          </Link>
        </div>

        {/* 6. Open Book Requests */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Open Requests
            </span>
            <div className="w-8 h-8 rounded-xl bg-pastel-peach dark:bg-amber-950 text-amber-800 dark:text-amber-300 flex items-center justify-center">
              <FilePlus2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {libraryMetrics.openBookRequestsCount}
          </p>
          <Link
            to="/librarian/requests"
            className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-1 block"
          >
            Review requests →
          </Link>
        </div>
      </div>

      {/* NEW: DEMANDING BOOKS & STOCK SHORTAGE RADAR SECTION */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#1B3B2B] text-[#B87D4B] flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#B87D4B] text-white text-[10px] font-extrabold uppercase tracking-wider">
                  High-Demand Radar
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Live Queue, Zero-Copy Shortages &amp; Member Demand
                </span>
              </div>
              <h2 className="font-serif text-xl sm:text-2xl text-slate-900 dark:text-white mt-1">
                Most Demanding Books &amp; Acquisition Priorities
              </h2>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setDemandFilter('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                demandFilter === 'all'
                  ? 'bg-[#1B3B2B] text-[#F5F3EE]'
                  : 'bg-[#F5F3EE] dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Top Demanding Books ({demandingBooks.slice(0, 6).length})
            </button>
            <button
              onClick={() => setDemandFilter('shortage')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                demandFilter === 'shortage'
                  ? 'bg-[#1B3B2B] text-[#B87D4B]'
                  : 'bg-[#F5F3EE] dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Shortage / Waitlisted ({demandingBooks.filter((d) => d.isShortage).length})
            </button>
            <button
              onClick={() => setDemandFilter('requested')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                demandFilter === 'requested'
                  ? 'bg-[#1B3B2B] text-[#8BA88E]'
                  : 'bg-[#F5F3EE] dark:bg-[#0D1B15] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Requested New Books ({openRequests.length})
            </button>
          </div>
        </div>

        {/* View 1 & 2: Catalogue High-Demand Books Grid */}
        {demandFilter !== 'requested' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayedDemandingBooks.map(
              ({ book, stats, queueCount, activeLoansCount, utilizationPct }) => {
                const isZeroAvailable = stats.availableCopies === 0;
                return (
                  <div
                    key={book.id}
                    className={`rounded-2xl p-4 border flex flex-col justify-between gap-4 transition-all ${
                      isZeroAvailable
                        ? 'bg-[#F5F3EE] dark:bg-[#214433]/50 border-[#B87D4B]'
                        : 'bg-[#F5F3EE]/70 dark:bg-[#0D1B15] border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-start gap-3.5">
                        <BookCover book={book} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isZeroAvailable ? (
                              <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-800 dark:text-rose-200 border border-rose-500/30 text-[10px] font-extrabold uppercase">
                                Critical • 0 Copies Left
                              </span>
                            ) : queueCount > 0 ? (
                              <span className="px-2 py-0.5 rounded-full bg-[#F4E6D8] text-[#1B3B2B] text-[10px] font-extrabold uppercase">
                                High Queue Demand
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-[#DCE6DD] text-[#1B3B2B] text-[10px] font-extrabold uppercase">
                                Trending ({utilizationPct}% Issued)
                              </span>
                            )}
                          </div>

                          <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white mt-1.5 line-clamp-2 leading-snug">
                            {book.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                            {book.author} • {book.category}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {book.location.rack} ({book.location.callNumber})
                          </p>
                        </div>
                      </div>

                      {/* Demand Metrics Bar */}
                      <div className="mt-3.5 grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/80 dark:border-slate-800 text-center">
                        <div>
                          <p className="text-[10px] font-semibold uppercase text-slate-500">
                            Available
                          </p>
                          <p
                            className={`text-sm font-bold mt-0.5 ${
                              isZeroAvailable
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                          >
                            {stats.availableCopies} / {stats.totalCopies}
                          </p>
                        </div>
                        <div className="border-x border-slate-200 dark:border-slate-700">
                          <p className="text-[10px] font-semibold uppercase text-slate-500">
                            FIFO Queue
                          </p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                            {queueCount} Waiting
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase text-slate-500">
                            Active Loans
                          </p>
                          <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                            {activeLoansCount} Issued
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                      <button
                        onClick={() => handleQuickAddCopy(book)}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#2B5B43] hover:bg-[#1B3B2B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5 text-[#8BA88E]" />
                        <span>Add Physical Copy</span>
                      </button>
                      <button
                        onClick={() => navigate(`/librarian/inventory?bookId=${book.id}`)}
                        className="py-2 px-3 rounded-xl bg-[#EAE4D7] dark:bg-[#234B37] hover:bg-[#DDD6C7] text-[#1B3B2B] dark:text-white text-xs font-semibold transition-colors"
                      >
                        Inspect
                      </button>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        ) : (
          /* View 3: Student & Faculty Requested New Books */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl p-4 bg-[#F5F3EE] dark:bg-[#0D1B15] border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        req.urgency === 'High'
                          ? 'bg-rose-500/15 text-rose-800 dark:text-rose-200'
                          : 'bg-[#F4E6D8] text-[#1B3B2B]'
                      }`}
                    >
                      {req.urgency || 'High'} Demand • {req.status}
                    </span>
                    <span className="text-[11px] text-slate-500">{req.createdAt}</span>
                  </div>
                  <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white mt-2">
                    {req.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {req.author} • {req.subject}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 line-clamp-2 italic">
                    "{req.reason}"
                  </p>
                  <p className="text-[11px] font-semibold text-[#2B5B43] dark:text-[#8BA88E] mt-2">
                    Requested by: {req.userName} ({req.userRole})
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  {req.status !== 'Approved' && (
                    <button
                      onClick={() =>
                        updateBookRequestStatus(
                          req.id,
                          'Approved',
                          'Approved from High-Demand Librarian Dashboard for immediate procurement.'
                        )
                      }
                      className="flex-1 py-2 px-3 rounded-xl bg-[#2B5B43] hover:bg-[#1B3B2B] text-white text-xs font-bold transition-colors"
                    >
                      Approve Acquisition
                    </button>
                  )}
                  <button
                    onClick={() => navigate('/librarian/requests')}
                    className="py-2 px-3 rounded-xl bg-[#EAE4D7] dark:bg-[#234B37] text-[#1B3B2B] dark:text-white text-xs font-semibold"
                  >
                    Open Desk →
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Operational Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active & Overdue Circulation Table (7 Cols) */}
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Active &amp; Overdue Circulation Desk
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Process 1-click returns to automatically update shelf inventory or FIFO reservation queues
              </p>
            </div>
            <Link
              to="/librarian/issue-return"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Open Full Desk →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="py-2.5 px-3">Book &amp; Copy</th>
                  <th className="py-2.5 px-3">Borrower</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeAndOverdueLoans.map((loan) => {
                  const book = books.find((b) => b.id === loan.bookId);
                  const borrower = users.find((u) => u.id === loan.userId);
                  const isOverdue = loan.status === 'Overdue';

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
                          {borrower?.name}
                        </p>
                        <span className="text-[10px] text-slate-400">
                          {borrower?.memberId}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700 dark:text-slate-300">
                        {loan.dueDate}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            isOverdue
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}
                        >
                          {loan.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => returnLoan(loan.id)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          Process Return
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 5 Cols: Pending Reservations & Open Requests */}
        <div className="lg:col-span-5 space-y-6">
          {/* FIFO Reservations Snapshot */}
          <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                FIFO Reservation Queue ({pendingReservations.length})
              </h2>
              <Link
                to="/librarian/reservations"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Manage All →
              </Link>
            </div>

            <div className="space-y-2.5">
              {pendingReservations.slice(0, 3).map((res) => {
                const book = books.find((b) => b.id === res.bookId);
                const student = users.find((u) => u.id === res.userId);
                return (
                  <div
                    key={res.id}
                    className="p-3 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {book?.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {student?.name} • Queue #{res.queuePosition} ({res.status})
                      </p>
                    </div>
                    <button
                      onClick={() => processNextReservationInQueue(res.bookId)}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-indigo-600 text-white shrink-0"
                    >
                      Check FIFO
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Open Student Purchase Requests */}
          <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Open Acquisition Requests ({openRequests.length})
              </h2>
              <Link
                to="/librarian/requests"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Review Desk →
              </Link>
            </div>

            <div className="space-y-2.5">
              {openRequests.slice(0, 3).map((req) => (
                <div
                  key={req.id}
                  onClick={() => navigate('/librarian/requests')}
                  className="p-3 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 hover:border-indigo-400 cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {req.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {req.userName} • {req.subject}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-300 shrink-0">
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
