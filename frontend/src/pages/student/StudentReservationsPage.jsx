import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Layers,
  BookOpen,
  Compass,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

import useBasePath from '../../hooks/useBasePath';
export default function StudentReservationsPage() {
  const base = useBasePath();
  const {
    currentUser,
    books,
    reservations,
    cancelReservation,
    borrowBook,
  } = useLibrary();

  const navigate = useNavigate();

  const myReservations = reservations.filter((r) => r.userId === currentUser.id);
  const activeReservations = myReservations.filter(
    (r) => r.status === 'Waiting' || r.status === 'Ready for Pickup'
  );
  const pastReservations = myReservations.filter(
    (r) => r.status === 'Fulfilled' || r.status === 'Cancelled'
  );

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            FIFO Queue Tracker
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            My Book Reservations
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            Track your position in the First-In, First-Out queue. When a copy returns, Queue #1 receives a 48-hour pickup hold.
          </p>
        </div>

        <Link
          to={`${base}/explore`}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white self-start sm:self-center shrink-0"
        >
          <Compass className="w-4 h-4" />
          Browse Catalogue
        </Link>
      </div>

      {/* Active Reservations */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          Active Queue Reservations ({activeReservations.length})
        </h2>

        {activeReservations.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-[#F5F3EE] dark:bg-slate-800/50 border border-dashed border-slate-200 dark:border-slate-700">
            <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No active reservations
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              You can place a reservation on any unavailable book in the catalogue.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeReservations.map((res) => {
              const book = books.find((b) => b.id === res.bookId);
              const isReady = res.status === 'Ready for Pickup';

              return (
                <div
                  key={res.id}
                  className={`p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isReady
                      ? 'bg-pastel-mint/40 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                      : 'bg-[#F5F3EE] dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <BookCover book={book} size="sm" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            isReady
                              ? 'bg-emerald-600 text-white'
                              : 'bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-200'
                          }`}
                        >
                          {isReady
                            ? '✓ Ready for Pickup at Desk 1'
                            : `FIFO Queue Position #${res.queuePosition}`}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Requested on {res.requestDate}
                        </span>
                      </div>

                      <Link
                        to={`${base}/book/${res.bookId}`}
                        className="text-base font-bold text-slate-900 dark:text-white hover:text-indigo-600 mt-1.5 block"
                      >
                        {book?.title}
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        by {book?.author} • {book?.location.rack}, {book?.location.shelf}
                      </p>

                      {isReady && res.pickupDeadline && (
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 mt-1.5">
                          Pickup Hold Deadline: {res.pickupDeadline}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
                    {isReady ? (
                      <button
                        onClick={() =>
                          borrowBook(res.bookId, currentUser.id, res.assignedCopyId)
                        }
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Confirm Pickup & Issue
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate(`${base}/book/${res.bookId}#rescue`)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-200 border border-amber-300/70 dark:border-amber-800 flex items-center gap-1.5"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        View Rescue Alternatives
                      </button>
                    )}

                    <button
                      onClick={() => cancelReservation(res.id)}
                      className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Past Reservations */}
      {pastReservations.length > 0 && (
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
            Past / Cancelled Reservations
          </h3>
          <div className="space-y-2">
            {pastReservations.map((res) => {
              const book = books.find((b) => b.id === res.bookId);
              return (
                <div
                  key={res.id}
                  className="p-3 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {book?.title}
                    </span>
                    <span className="text-slate-400 ml-2">Requested {res.requestDate}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                    {res.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
