import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  BookMarked,
  CalendarClock,
  Clock,
  Target,
  ArrowRight,
  TabletSmartphone,
  Bell,
  Megaphone,
  RefreshCw,
  Compass,
  GraduationCap,
  ScanBarcode,
  Search,
  BarChart2,
  X,
  MapPin,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

import useBasePath from '../../hooks/useBasePath';
export default function StudentOverview() {
  const base = useBasePath();
  const {
    theme,
    currentUser,
    books,
    loans,
    reservations,
    readingProgress,
    announcements,
    notifications,
    weeklyReadingData,
    renewLoan,
    returnLoan,
    markNotificationRead,
    getBookStats,
  } = useLibrary();

  const navigate = useNavigate();
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanQuery, setScanQuery] = useState('');

  const isDark = theme === 'dark';

  // Calculate live stats for currentUser
  const myActiveLoans = loans.filter(
    (l) => l.userId === currentUser.id && (l.status === 'Active' || l.status === 'Overdue')
  );

  const myReturnedLoansCount = loans.filter(
    (l) => l.userId === currentUser.id && l.status === 'Returned'
  ).length;

  const myActiveReservations = reservations.filter(
    (r) =>
      r.userId === currentUser.id &&
      (r.status === 'Waiting' || r.status === 'Ready for Pickup')
  );

  const completedInReaderCount = Object.values(readingProgress).filter(
    (p) => p.status === 'Completed'
  ).length;

  const totalCompletedBooks =
    (currentUser.completedCountBase || 5) + completedInReaderCount;
  const yearlyGoal = currentUser.yearlyGoal || 12;
  const goalPercent = Math.min(100, Math.round((totalCompletedBooks / yearlyGoal) * 100));

  // Continue Reading books
  const continueReadingItems = Object.values(readingProgress)
    .filter((p) => p.progressPercent > 0 && p.progressPercent < 100)
    .map((p) => ({
      ...p,
      book: books.find((b) => b.id === p.bookId),
    }))
    .filter((item) => item.book);

  const primaryContinueBook = continueReadingItems[0]?.book || books[2];

  // Recommended books
  const recommendedBooks = books.slice(0, 4);

  // User notifications
  const myNotifications = notifications
    .filter((n) => n.userId === currentUser.id || n.roleTarget === currentUser.role)
    .slice(0, 4);

  // Active announcements
  const activeAnnouncements = announcements.filter((a) => a.active);

  const firstName = currentUser.name.split(' ')[0];

  // Scan / Quick Find results
  const scanResults = books
    .filter((b) => {
      if (!scanQuery.trim()) return true;
      const q = scanQuery.toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.location.callNumber.toLowerCase().includes(q) ||
        b.copies.some((c) => c.accessionNumber.toLowerCase().includes(q))
      );
    })
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome Panel with Personalized Greeting & Contextual Action */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-2xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-[#EAE4D7] text-[#1B3B2B] dark:bg-indigo-950 dark:text-indigo-200">
              {currentUser.roleLabel}
            </span>
            <span className="text-xs text-[#5C7463] dark:text-slate-400">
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
          <p className="text-xs sm:text-sm text-[#5C7463] dark:text-slate-300 mt-1">
            You’re 64% through <strong>{primaryContinueBook?.title}</strong> and on track for your {yearlyGoal}-book reading goal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => navigate(primaryContinueBook?.id ? `${base}/reader/${primaryContinueBook.id}` : `${base}/reader`)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white shadow-sm shadow-[#2B5B43]/20 transition-all"
          >
            <TabletSmartphone className="w-4 h-4" />
            Continue reading
            <ArrowRight className="w-4 h-4" />
          </button>
          <Link
            to={`${base}/explore`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] hover:bg-[#EAE4D7]/60 dark:hover:bg-slate-800 text-[#1B3B2B] dark:text-slate-100 border border-[#DDD6C7] dark:border-[#223E31] transition-colors"
          >
            <Compass className="w-4 h-4 text-[#2B5B43] dark:text-indigo-400" />
            Explore Library
          </Link>
        </div>
      </div>

      {/* Quick Actions Bar (Search Books, Scan/Find a Book, My Borrowings, Open StudyMate) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => navigate(`${base}/explore`)}
          className="p-3.5 rounded-2xl bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] transition-all flex items-center gap-3 text-left shadow-2xs"
        >
          <div className="w-9 h-9 rounded-xl bg-[#EAE4D7] dark:bg-indigo-950 text-[#2B5B43] dark:text-indigo-300 flex items-center justify-center shrink-0">
            <Search className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-[#1B3B2B] dark:text-white truncate">
              Search Books
            </p>
            <p className="text-[11px] text-[#5C7463] dark:text-slate-400 truncate">
              Browse {books.length} titles
            </p>
          </div>
        </button>

        <button
          onClick={() => setScanModalOpen(true)}
          className="p-3.5 rounded-2xl bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] transition-all flex items-center gap-3 text-left shadow-2xs"
        >
          <div className="w-9 h-9 rounded-xl bg-[#DCE6DD] dark:bg-sky-950 text-[#2B5B43] dark:text-sky-300 flex items-center justify-center shrink-0">
            <ScanBarcode className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-[#1B3B2B] dark:text-white truncate">
              Scan / Find a Book
            </p>
            <p className="text-[11px] text-[#5C7463] dark:text-slate-400 truncate">
              ISBN, Call No. or Rack
            </p>
          </div>
        </button>

        <button
          onClick={() => navigate(`${base}/borrowing`)}
          className="p-3.5 rounded-2xl bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] transition-all flex items-center gap-3 text-left shadow-2xs"
        >
          <div className="w-9 h-9 rounded-xl bg-[#F4E6D8] dark:bg-amber-950 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
            <BookMarked className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-[#1B3B2B] dark:text-white truncate">
              My Borrowings
            </p>
            <p className="text-[11px] text-[#5C7463] dark:text-slate-400 truncate">
              {myActiveLoans.length} active loans
            </p>
          </div>
        </button>

        <button
          onClick={() => navigate(`${base}/studymate`)}
          className="p-3.5 rounded-2xl bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] transition-all flex items-center gap-3 text-left shadow-2xs"
        >
          <div className="w-9 h-9 rounded-xl bg-[#DCE6DD] dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold text-[#1B3B2B] dark:text-white truncate">
              Open StudyMate
            </p>
            <p className="text-[11px] text-[#5C7463] dark:text-slate-400 truncate">
              Flashcards & Quizzes
            </p>
          </div>
        </button>
      </div>

      {/* 4 Compact Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Currently Borrowed */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C7463] dark:text-slate-400">
              Currently Borrowed
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#DCE6DD] dark:bg-sky-950 text-[#2B5B43] dark:text-sky-300 flex items-center justify-center">
              <BookMarked className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#1B3B2B] dark:text-white mt-2">
            {myActiveLoans.length}{' '}
            <span className="text-xs font-normal text-[#5C7463] dark:text-slate-400">
              / {currentUser.maxBooksAllowed} limit
            </span>
          </p>
          <Link
            to={`${base}/borrowing`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B5B43] dark:text-indigo-400 hover:underline mt-2"
          >
            View loans ({myReturnedLoansCount} past) <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Card 2: Pending Returns */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C7463] dark:text-slate-400">
              Pending Returns
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#F4E6D8] dark:bg-amber-950 text-amber-800 dark:text-amber-300 flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#1B3B2B] dark:text-white mt-2">
            {myActiveLoans.length > 0
              ? [...myActiveLoans].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]
                  .dueDate
              : 'All Returned'}
          </p>
          <p className="text-xs text-[#5C7463] dark:text-slate-400 mt-2">
            {myActiveLoans.length > 0
              ? `${myActiveLoans.length} print cop${myActiveLoans.length > 1 ? 'ies' : 'y'} due soon`
              : 'No pending physical returns'}
          </p>
        </div>

        {/* Card 3: Reading Progress */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C7463] dark:text-slate-400">
              Reading Progress
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#DCE6DD] dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-2">
            <p className="text-2xl font-bold text-[#1B3B2B] dark:text-white">
              {totalCompletedBooks}{' '}
              <span className="text-xs font-normal text-[#5C7463] dark:text-slate-400">
                / {yearlyGoal} books
              </span>
            </p>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {goalPercent}%
            </span>
          </div>
          <div className="w-full h-2 bg-[#F5F3EE] dark:bg-slate-700 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${goalPercent}%` }}
            />
          </div>
        </div>

        {/* Card 4: Active Reservations */}
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5C7463] dark:text-slate-400">
              Active Reservations
            </span>
            <div className="w-9 h-9 rounded-xl bg-[#EAE4D7] dark:bg-indigo-950 text-[#2B5B43] dark:text-indigo-300 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-[#1B3B2B] dark:text-white mt-2">
            {myActiveReservations.length}
          </p>
          <Link
            to={`${base}/reservations`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B5B43] dark:text-indigo-400 hover:underline mt-2"
          >
            Track FIFO queue <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Main Two-Column Section: Continue Reading + Weekly Reading Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Continue Reading */}
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white flex items-center gap-2">
                  <TabletSmartphone className="w-4 h-4 text-[#2B5B43] dark:text-indigo-400" />
                  Continue Reading
                </h2>
                <p className="text-xs text-[#5C7463] dark:text-slate-400">
                  Synced progress, chapter bookmarks, and StudyMate notes
                </p>
              </div>
              <Link
                to={`${base}/reader`}
                className="text-xs font-semibold text-[#2B5B43] dark:text-indigo-400 hover:underline"
              >
                Open Flex Hub →
              </Link>
            </div>

            {continueReadingItems.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-[#F5F3EE] dark:bg-[#0D1B15]/60 border border-dashed border-[#DDD6C7] dark:border-[#223E31]">
                <TabletSmartphone className="w-8 h-8 text-[#5C7463] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#1B3B2B] dark:text-slate-200">
                  No active digital books in progress
                </p>
                <p className="text-xs text-[#5C7463] dark:text-slate-400 mt-1">
                  Open any authorised digital book from the catalogue to start reading.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {continueReadingItems.map(
                  ({ book, progressPercent, currentChapterIndex, bookmarks }) => {
                    const chapter =
                      book.chapters?.[currentChapterIndex] || book.chapters?.[0];
                    return (
                      <div
                        key={book.id}
                        className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15]/60 border border-[#DDD6C7] dark:border-[#223E31] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <BookCover book={book} size="sm" />
                          <div className="min-w-0 flex-1">
                            <Link
                              to={`${base}/book/${book.id}`}
                              className="text-sm font-bold text-[#1B3B2B] dark:text-slate-100 hover:text-[#2B5B43] truncate block"
                            >
                              {book.title}
                            </Link>
                            <p className="text-xs text-[#5C7463] dark:text-slate-400 truncate">
                              {book.author} •{' '}
                              {chapter
                                ? `Ch. ${chapter.number}: ${chapter.title}`
                                : 'Digital Edition'}
                            </p>
                            <div className="mt-2.5 flex items-center gap-3">
                              <div className="w-36 sm:w-44 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#2B5B43] rounded-full transition-all duration-300"
                                  style={{ width: `${progressPercent}%` }}
                                />
                              </div>
                              <span className="text-xs font-bold text-[#1B3B2B] dark:text-slate-200">
                                {progressPercent}%
                              </span>
                              {bookmarks?.length > 0 && (
                                <span className="text-[11px] text-[#5C7463] dark:text-slate-400">
                                  • {bookmarks.length} bookmark{bookmarks.length > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => navigate(`${base}/reader/${book.id}`)}
                          className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white shrink-0 self-start sm:self-center transition-colors"
                        >
                          Resume Reading
                        </button>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Cols: Weekly Reading Activity Chart */}
        <div className="lg:col-span-5 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-[#2B5B43] dark:text-indigo-400" />
                  Weekly Reading Activity
                </h2>
                <p className="text-xs text-[#5C7463] dark:text-slate-400">
                  390 minutes read across 7 days (Avg. 55 min/day)
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#DCE6DD] text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                +18% vs last week
              </span>
            </div>

            <div className="h-52 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={weeklyReadingData}
                  margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDark ? '#223E31' : '#DDD6C7'}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: isDark ? '#8F9B94' : '#5C7463', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: isDark ? '#8F9B94' : '#5C7463', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#14261E' : '#FFFFFF',
                      borderColor: isDark ? '#223E31' : '#DDD6C7',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="minutes"
                    name="Minutes Read"
                    fill="#2B5B43"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Recommended for You Section */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white">
              Recommended for You
            </h2>
            <p className="text-xs text-[#5C7463] dark:text-slate-400">
              Matched to your {currentUser.department} coursework and reading history
            </p>
          </div>
          <Link
            to={`${base}/explore`}
            className="text-xs font-semibold text-[#2B5B43] dark:text-indigo-400 hover:underline"
          >
            Explore All →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommendedBooks.map((book) => {
            const stats = getBookStats(book);
            return (
              <div
                key={book.id}
                onClick={() => navigate(`${base}/book/${book.id}`)}
                className="p-4 rounded-2xl bg-[#F5F3EE] dark:bg-[#0D1B15]/60 border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] cursor-pointer transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <BookCover book={book} size="sm" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#2B5B43] dark:text-indigo-400">
                      {book.category}
                    </span>
                    <h3 className="text-xs font-bold text-[#1B3B2B] dark:text-slate-100 line-clamp-2 mt-0.5">
                      {book.title}
                    </h3>
                    <p className="text-[11px] text-[#5C7463] dark:text-slate-400 truncate mt-0.5">
                      {book.author}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#DDD6C7] dark:border-[#223E31] flex items-center justify-between">
                  {stats.isPhysicallyAvailable ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DCE6DD] text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                      {stats.availableCopies} Available
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F4E6D8] text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                      Rescue & Discover
                    </span>
                  )}
                  <span className="text-[11px] font-semibold text-[#2B5B43] dark:text-indigo-400">
                    Open →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: Upcoming Due Dates & Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upcoming Due Dates (6 Cols) */}
        <div className="lg:col-span-6 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                Upcoming Due Dates
              </h2>
              <p className="text-xs text-[#5C7463] dark:text-slate-400">
                Renew online or return copies at Circulation Desk 1
              </p>
            </div>
            <Link
              to={`${base}/borrowing`}
              className="text-xs font-semibold text-[#2B5B43] dark:text-indigo-400 hover:underline"
            >
              Manage All →
            </Link>
          </div>

          {myActiveLoans.length === 0 ? (
            <div className="p-6 text-center rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15]/60 border border-dashed border-[#DDD6C7] dark:border-[#223E31]">
              <p className="text-sm font-semibold text-[#1B3B2B] dark:text-slate-200">
                No active physical loans
              </p>
              <p className="text-xs text-[#5C7463] dark:text-slate-400 mt-1">
                Borrow a print edition from the catalogue to track due dates here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myActiveLoans.map((loan) => {
                const book = books.find((b) => b.id === loan.bookId);
                const isOverdue = loan.status === 'Overdue';
                return (
                  <div
                    key={loan.id}
                    className="p-3.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15]/60 border border-[#DDD6C7] dark:border-[#223E31] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`${base}/book/${loan.bookId}`}
                        className="text-xs font-bold text-[#1B3B2B] dark:text-slate-100 hover:text-[#2B5B43] truncate block"
                      >
                        {book?.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] font-mono text-[#5C7463]">
                          {loan.accessionNumber}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isOverdue
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-[#F4E6D8] text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          Due {loan.dueDate}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => renewLoan(loan.id)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] text-[#1B3B2B] dark:text-slate-200 flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3" />
                        Renew
                      </button>
                      <button
                        onClick={() => returnLoan(loan.id)}
                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        Return
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Notifications & Campus Announcements (6 Cols) */}
        <div className="lg:col-span-6 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#2B5B43] dark:text-indigo-400" />
                Notifications & Library Notices
              </h2>
              <p className="text-xs text-[#5C7463] dark:text-slate-400">
                Queue updates, request decisions, and reading hall hours
              </p>
            </div>
            <Link
              to={`${base}/notifications`}
              className="text-xs font-semibold text-[#2B5B43] dark:text-indigo-400 hover:underline"
            >
              View All →
            </Link>
          </div>

          <div className="space-y-2.5">
            {activeAnnouncements.slice(0, 1).map((ann) => (
              <div
                key={ann.id}
                className="p-3 rounded-xl bg-[#EAE4D7]/50 dark:bg-indigo-950/35 border border-indigo-200/70 dark:border-indigo-800/50"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#2B5B43] dark:text-indigo-300">
                  <Megaphone className="w-3.5 h-3.5" />
                  <span>Pinned Library Announcement</span>
                </div>
                <p className="text-xs font-bold text-[#1B3B2B] dark:text-white mt-1">
                  {ann.title}
                </p>
                <p className="text-xs text-[#5C7463] dark:text-slate-300 mt-0.5 line-clamp-2">
                  {ann.content}
                </p>
              </div>
            ))}

            {myNotifications.slice(0, 3).map((notif) => (
              <div
                key={notif.id}
                onClick={() => {
                  markNotificationRead(notif.id);
                  if (notif.link) navigate(notif.link);
                }}
                className={`p-3 rounded-xl border transition-colors cursor-pointer ${
                  !notif.read
                    ? 'bg-[#DCE6DD]/50 dark:bg-sky-950/30 border-blue-200/70 dark:border-sky-800/60'
                    : 'bg-[#F5F3EE] dark:bg-[#0D1B15]/50 border-[#DDD6C7] dark:border-[#223E31]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#1B3B2B] dark:text-slate-100">
                    {notif.title}
                  </p>
                  <span className="text-[10px] text-[#5C7463] shrink-0">
                    {notif.createdAt}
                  </span>
                </div>
                <p className="text-xs text-[#5C7463] dark:text-slate-300 mt-0.5 line-clamp-1">
                  {notif.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scan / Quick Shelf Finder Modal */}
      {scanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1B15]/60 backdrop-blur-xs">
          <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#EAE4D7] dark:bg-indigo-950 text-[#2B5B43] dark:text-indigo-300 flex items-center justify-center">
                  <ScanBarcode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#1B3B2B] dark:text-white">
                    Scan Barcode / Quick Shelf Locator
                  </h3>
                  <p className="text-xs text-[#5C7463] dark:text-slate-400">
                    Enter an ISBN, Accession Number (e.g., ACC-2026-0101), or Call Number
                  </p>
                </div>
              </div>
              <button
                onClick={() => setScanModalOpen(false)}
                className="p-1.5 rounded-lg text-[#5C7463] hover:text-[#1B3B2B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              type="text"
              value={scanQuery}
              onChange={(e) => setScanQuery(e.target.value)}
              placeholder="Scan or type ISBN (978-1449373320), Call No (005.74 KLE), or Title..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-xs sm:text-sm font-mono text-[#1B3B2B] dark:text-white"
              autoFocus
            />

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {scanResults.map((b) => (
                <div
                  key={b.id}
                  onClick={() => {
                    setScanModalOpen(false);
                    navigate(`${base}/book/${b.id}`);
                  }}
                  className="p-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15]/70 border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43] cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1B3B2B] dark:text-white truncate">
                      {b.title}
                    </p>
                    <p className="text-[11px] text-[#5C7463] dark:text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-[#2B5B43]" />
                      {b.location.floor} • {b.location.rack}, {b.location.shelf} ({b.location.callNumber})
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#2B5B43] dark:text-indigo-400 shrink-0">
                    Locate →
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
