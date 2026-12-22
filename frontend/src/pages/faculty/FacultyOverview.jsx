import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookMarked,
  Clock,
  ListChecks,
  FilePlus2,
  Compass,
  TabletSmartphone,
  Megaphone,
  Bell,
  ArrowRight,
  RefreshCw,
  CalendarClock,
  Briefcase,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

export default function FacultyOverview() {
  const {
    currentUser,
    books,
    loans,
    reservations,
    readingLists,
    announcements,
    notifications,
    loanPolicy,
    renewLoan,
    getBookStats,
  } = useLibrary();

  const navigate = useNavigate();

  const myActiveLoans = loans.filter(
    (l) => l.userId === currentUser?.id && (l.status === 'Active' || l.status === 'Overdue')
  );
  const myActiveReservations = reservations.filter(
    (r) =>
      r.userId === currentUser?.id &&
      (r.status === 'Waiting' || r.status === 'Ready for Pickup')
  );

  const facultyLoanLimit = loanPolicy.facultyMaxLoans || currentUser?.maxBooksAllowed || 10;
  const facultyLoanDays = loanPolicy.facultyLoanDays || 28;
  const activeAnnouncements = announcements.filter((a) => a.active);
  const recommendedBooks = books.filter((b) => b.status !== 'archived').slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Faculty Welcome Header */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-2xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#F4E6D8] text-[#1B3B2B] dark:bg-[#234B37] dark:text-[#D8A473]">
              <Briefcase className="w-3.5 h-3.5 text-[#B87D4B]" />
              {currentUser?.roleLabel || 'Faculty Member'}
            </span>
            <span className="text-xs text-[#5C7463] dark:text-slate-400">
              ID: {currentUser?.memberId} • {currentUser?.department}
            </span>
          </div>
          <h1 className="mt-2.5 leading-tight">
            <span className="block font-sans text-base sm:text-lg font-semibold text-[#6E8B74] dark:text-[#8BA88E]">
              Faculty Research &amp; Teaching Portal
            </span>
            <span className="block font-serif text-2xl sm:text-4xl font-bold text-[#1B3B2B] dark:text-[#F5F3EE] mt-0.5">
              {currentUser?.name}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#5C7463] dark:text-slate-300 mt-1">
            Faculty privileges active: up to <strong>{facultyLoanLimit}</strong> concurrent loans for{' '}
            <strong>{facultyLoanDays} days</strong> per checkout, plus course reading lists and acquisition requests.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/faculty/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white shadow-sm transition-all"
          >
            <Compass className="w-4 h-4" />
            Explore Catalogue
          </Link>
          <Link
            to="/faculty/requests"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#B87D4B] hover:bg-[#C68B59] text-white transition-all"
          >
            <FilePlus2 className="w-4 h-4" />
            Request Course Text
          </Link>
        </div>
      </div>

      {/* 4 Faculty KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          onClick={() => navigate('/faculty/borrowing')}
          className="text-left p-5 rounded-2xl bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5C7463]">
              Active Borrowings
            </span>
            <BookMarked className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#1B3B2B] dark:text-white mt-2">
            {myActiveLoans.length}{' '}
            <span className="text-sm font-sans font-semibold text-[#5C7463]">
              / {facultyLoanLimit}
            </span>
          </p>
          <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] mt-1">
            {facultyLoanDays}-day faculty circulation period
          </p>
        </button>

        <button
          onClick={() => navigate('/faculty/reservations')}
          className="text-left p-5 rounded-2xl bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5C7463]">
              Reservations
            </span>
            <Clock className="w-4 h-4 text-[#B87D4B]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#1B3B2B] dark:text-white mt-2">
            {myActiveReservations.length}
          </p>
          <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] mt-1">
            Active FIFO hold queue items
          </p>
        </button>

        <button
          onClick={() => navigate('/faculty/lists')}
          className="text-left p-5 rounded-2xl bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5C7463]">
              Course Reading Lists
            </span>
            <ListChecks className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#1B3B2B] dark:text-white mt-2">
            {readingLists.length}
          </p>
          <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] mt-1">
            Curated syllabus &amp; lab collections
          </p>
        </button>

        <button
          onClick={() => navigate('/faculty/reader')}
          className="text-left p-5 rounded-2xl bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5C7463]">
              Digital Library
            </span>
            <TabletSmartphone className="w-4 h-4 text-[#B87D4B]" />
          </div>
          <p className="font-serif text-3xl font-bold text-[#1B3B2B] dark:text-white mt-2">
            {books.filter((b) => b.digitalAccess?.hasDigital).length}
          </p>
          <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] mt-1">
            Authorized digital editions available
          </p>
        </button>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Borrowed Books (7 Cols) */}
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E]" />
              My Checked-Out Faculty Resources
            </h2>
            <Link
              to="/faculty/borrowing"
              className="text-xs font-semibold text-[#2B5B43] dark:text-[#8BA88E] hover:underline flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {myActiveLoans.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-dashed border-[#DDD6C7] dark:border-[#223E31]">
              <p className="text-sm font-semibold text-[#1B3B2B] dark:text-white">
                No active physical checkouts
              </p>
              <p className="text-xs text-[#5C7463] mt-1">
                Explore the catalogue to borrow books for up to {facultyLoanDays} days.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myActiveLoans.slice(0, 4).map((loan) => {
                const book = books.find((b) => b.id === loan.bookId) || loan.bookDetails;
                return (
                  <div
                    key={loan.id}
                    className="p-3.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BookCover book={book} size="xs" />
                      <div className="min-w-0">
                        <Link
                          to={`/faculty/book/${loan.bookId}`}
                          className="text-xs sm:text-sm font-bold text-[#1B3B2B] dark:text-white hover:underline truncate block"
                        >
                          {book?.title || 'Book Title'}
                        </Link>
                        <p className="text-[11px] text-[#5C7463] dark:text-[#A3B8A8]">
                          Copy {loan.accessionNumber} • Due{' '}
                          <strong className={loan.status === 'Overdue' ? 'text-rose-600' : ''}>
                            {loan.dueDate}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => renewLoan(loan.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] shrink-0"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-[#2B5B43] dark:text-[#8BA88E]" />
                      Renew
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Announcements & Alerts (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white mb-3 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-[#B87D4B]" />
              Faculty &amp; Campus Announcements
            </h2>
            {activeAnnouncements.length === 0 ? (
              <p className="text-xs text-[#5C7463]">No active announcements right now.</p>
            ) : (
              <div className="space-y-3">
                {activeAnnouncements.slice(0, 3).map((ann) => (
                  <div
                    key={ann.id}
                    className="p-3.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DCE6DD] text-[#1B3B2B]">
                        {ann.category}
                      </span>
                      <span className="text-[10px] text-[#5C7463]">{ann.createdAt}</span>
                    </div>
                    <h3 className="text-xs font-bold text-[#1B3B2B] dark:text-white mt-1.5">
                      {ann.title}
                    </h3>
                    <p className="text-[11px] text-[#5C7463] dark:text-[#A3B8A8] mt-1 line-clamp-2">
                      {ann.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-[#1B3B2B] dark:text-white flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-[#2B5B43] dark:text-[#8BA88E]" />
                Recent Alerts ({notifications.filter((n) => !n.read).length} unread)
              </h3>
              <Link
                to="/faculty/notifications"
                className="text-xs font-semibold text-[#2B5B43] dark:text-[#8BA88E] hover:underline"
              >
                Open Center
              </Link>
            </div>
            <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8]">
              {notifications[0]?.message || 'You are all caught up on due dates and acquisitions.'}
            </p>
          </div>
        </div>
      </div>

      {/* Recommended Catalogue Preview */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white">
            Catalogue Highlights for Course Reserves
          </h2>
          <Link
            to="/faculty/explore"
            className="text-xs font-semibold text-[#2B5B43] dark:text-[#8BA88E] hover:underline"
          >
            Browse Full Library →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendedBooks.map((book) => {
            const stats = getBookStats(book);
            return (
              <Link
                key={book.id}
                to={`/faculty/book/${book.id}`}
                className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] transition-all flex gap-3"
              >
                <BookCover book={book} size="sm" />
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase text-[#B87D4B]">
                    {book.category}
                  </span>
                  <h3 className="text-xs font-bold text-[#1B3B2B] dark:text-white line-clamp-2 mt-0.5">
                    {book.title}
                  </h3>
                  <p className="text-[11px] text-[#5C7463] truncate mt-1">{book.author}</p>
                  <span className="inline-block mt-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DCE6DD] text-[#1B3B2B]">
                    {stats.availableCopies}/{stats.totalCopies} Available
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
