import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookMarked,
  TabletSmartphone,
  CheckCircle2,
  Target,
  RefreshCw,
  CalendarClock,
  History,
  MapPin,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

import useBasePath from '../../hooks/useBasePath';
export default function StudentBorrowingPage() {
  const base = useBasePath();
  const {
    currentUser,
    books,
    loans,
    readingProgress,
    renewLoan,
    returnLoan,
    updateReadingProgress,
    updateYearlyGoal,
  } = useLibrary();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('borrowed'); // 'borrowed' | 'reading' | 'completed' | 'history'
  const [goalInput, setGoalInput] = useState(currentUser.yearlyGoal || 12);

  // 1. Currently Borrowed Physical Books
  const activeLoans = loans.filter(
    (l) => l.userId === currentUser.id && (l.status === 'Active' || l.status === 'Overdue')
  );

  // 2. Historical Returned Physical Loans
  const returnedLoans = loans.filter(
    (l) => l.userId === currentUser.id && l.status === 'Returned'
  );

  // 3. Books Being Read Digitally
  const currentlyReadingDigital = Object.values(readingProgress)
    .filter((p) => p.status === 'Reading' && p.progressPercent < 100)
    .map((p) => ({ ...p, book: books.find((b) => b.id === p.bookId) }))
    .filter((item) => item.book);

  // 4. Books Marked Completed
  const completedBooksList = Object.values(readingProgress)
    .filter((p) => p.status === 'Completed' || p.progressPercent === 100)
    .map((p) => ({ ...p, book: books.find((b) => b.id === p.bookId) }))
    .filter((item) => item.book);

  const totalCompletedCount =
    (currentUser.completedCountBase || 5) + completedBooksList.length;
  const yearlyGoal = currentUser.yearlyGoal || 12;
  const goalPercent = Math.min(100, Math.round((totalCompletedCount / yearlyGoal) * 100));

  const handleGoalUpdate = (e) => {
    e.preventDefault();
    updateYearlyGoal(goalInput);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Reading Goal Tracker Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Borrowing & Reading Tracker
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              My Borrowed Books, Active Reading & History
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
              Clearly track which books are physically checked out to you, which digital editions you are actively reading, and which titles you have completed.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="p-3 rounded-xl bg-pastel-blue/50 dark:bg-sky-950/40">
              <p className="text-[11px] font-semibold text-blue-900 dark:text-sky-300">
                Physically Borrowed
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {activeLoans.length} / {currentUser.maxBooksAllowed}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-pastel-lavender/50 dark:bg-violet-950/40">
              <p className="text-[11px] font-semibold text-violet-900 dark:text-violet-300">
                Reading in Flex
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {currentlyReadingDigital.length} Active
              </p>
            </div>
            <div className="p-3 rounded-xl bg-pastel-mint/60 dark:bg-emerald-950/40">
              <p className="text-[11px] font-semibold text-emerald-900 dark:text-emerald-300">
                Completed (2026)
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                {totalCompletedCount} Books
              </p>
            </div>
          </div>
        </div>

        {/* Yearly Reading Goal Tracker (5 Cols) */}
        <div className="lg:col-span-5 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Target className="w-4 h-4" />
                2026 Yearly Reading Goal
              </span>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-pastel-mint dark:bg-emerald-950 px-2.5 py-0.5 rounded-full">
                {goalPercent}% Achieved
              </span>
            </div>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
              {totalCompletedCount} of {yearlyGoal} Books Completed
            </p>
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden mt-3">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${goalPercent}%` }}
              />
            </div>
          </div>

          <form
            onSubmit={handleGoalUpdate}
            className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2"
          >
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Adjust Yearly Target:
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="w-20 px-2.5 py-1.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Update Goal
            </button>
          </form>
        </div>
      </div>

      {/* Distinct Status Tabs */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap gap-2 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setActiveTab('borrowed')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 ${
              activeTab === 'borrowed'
                ? 'bg-indigo-600 text-white'
                : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            1. Physically Borrowed ({activeLoans.length})
          </button>

          <button
            onClick={() => setActiveTab('reading')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 ${
              activeTab === 'reading'
                ? 'bg-indigo-600 text-white'
                : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <TabletSmartphone className="w-4 h-4" />
            2. Currently Reading ({currentlyReadingDigital.length})
          </button>

          <button
            onClick={() => setActiveTab('completed')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 ${
              activeTab === 'completed'
                ? 'bg-indigo-600 text-white'
                : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            3. Marked Completed ({completedBooksList.length})
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white'
                : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <History className="w-4 h-4" />
            4. Past Loan History ({returnedLoans.length})
          </button>
        </div>

        {/* Tab 1: Active Physical Loans */}
        {activeTab === 'borrowed' && (
          <div className="space-y-3.5">
            {activeLoans.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                You have no physical copies currently checked out. Visit Explore Library to borrow a book.
              </div>
            ) : (
              activeLoans.map((loan) => {
                const book = books.find((b) => b.id === loan.bookId);
                return (
                  <div
                    key={loan.id}
                    className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <BookCover book={book} size="sm" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-pastel-blue text-blue-900 dark:bg-sky-950 dark:text-sky-200">
                            Physical Loan ({loan.accessionNumber})
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              loan.status === 'Overdue'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                : 'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                            }`}
                          >
                            {loan.status}
                          </span>
                        </div>
                        <Link
                          to={`${base}/book/${loan.bookId}`}
                          className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 mt-1 block"
                        >
                          {book?.title}
                        </Link>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Issued: {loan.issueDate} • Due: <strong>{loan.dueDate}</strong> • Renewals used: {loan.renewalsUsed}/2
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <button
                        onClick={() => renewLoan(loan.id)}
                        className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#FAF8F4] dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 flex items-center gap-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Renew (+7d)
                      </button>
                      <button
                        onClick={() => returnLoan(loan.id)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        Return Physical Copy
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: Currently Reading in Flex Reader */}
        {activeTab === 'reading' && (
          <div className="space-y-3.5">
            {currentlyReadingDigital.map(({ book, progressPercent, currentChapterIndex }) => (
              <div
                key={book.id}
                className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <BookCover book={book} size="sm" />
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-200">
                      In Progress • {progressPercent}% Read
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Currently on Chapter {(currentChapterIndex || 0) + 1}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      updateReadingProgress(book.id, {
                        progressPercent: 100,
                        status: 'Completed',
                      })
                    }
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#FAF8F4] dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200"
                  >
                    Mark Completed
                  </button>
                  <button
                    onClick={() => navigate(`${base}/reader/${book.id}`)}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                  >
                    Continue Reading
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Completed Books */}
        {activeTab === 'completed' && (
          <div className="space-y-3.5">
            {completedBooksList.map(({ book, lastReadAt }) => (
              <div
                key={book.id}
                className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <BookCover book={book} size="sm" />
                  <div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                      ✓ 100% Completed
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      by {book.author} • Counted toward 2026 Reading Goal
                    </p>
                  </div>
                </div>
                <Link
                  to={`${base}/reader/${book.id}`}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FAF8F4] dark:bg-slate-700 border border-slate-200 dark:border-slate-600"
                >
                  Review Book
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: Borrowing History */}
        {activeTab === 'history' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 uppercase tracking-wider text-[11px]">
                  <th className="py-2.5 px-3">Book Title</th>
                  <th className="py-2.5 px-3">Accession No.</th>
                  <th className="py-2.5 px-3">Issued Date</th>
                  <th className="py-2.5 px-3">Returned Date</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {returnedLoans.map((loan) => {
                  const book = books.find((b) => b.id === loan.bookId);
                  return (
                    <tr key={loan.id}>
                      <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                        {book?.title}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-500">
                        {loan.accessionNumber}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {loan.issueDate}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {loan.returnDate}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          Returned
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
