import React from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Play,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function LibrarianReservationsPage() {
  const {
    books,
    users,
    reservations,
    processNextReservationInQueue,
    borrowBook,
    cancelReservation,
    getBookStats,
  } = useLibrary();

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Deterministic FIFO Queue Engine
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Reservation Queue Management
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          Reservations are processed strictly in First-In, First-Out (FIFO) order. Returning a copy at the Issue/Return Desk automatically allocates the copy to Queue Position #1 with a 48-hour pickup deadline.
        </p>
      </div>

      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 uppercase tracking-wider text-[11px]">
              <th className="py-3 px-3">Queue Order</th>
              <th className="py-3 px-3">Book Title & Shelf Availability</th>
              <th className="py-3 px-3">Student / Faculty</th>
              <th className="py-3 px-3">Request Date</th>
              <th className="py-3 px-3">Status & Pickup Deadline</th>
              <th className="py-3 px-3 text-right">FIFO Queue Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {reservations.map((res) => {
              const book = books.find((b) => b.id === res.bookId);
              const student = users.find((u) => u.id === res.userId);
              const stats = getBookStats(book);

              return (
                <tr key={res.id}>
                  <td className="py-3.5 px-3">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg font-bold bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-200">
                      #{res.queuePosition}
                    </span>
                  </td>

                  <td className="py-3.5 px-3">
                    <p className="font-bold text-slate-900 dark:text-white">
                      {book?.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Available Copies: {stats.availableCopies} • Reserved Copies:{' '}
                      {stats.reservedCopies}
                    </p>
                  </td>

                  <td className="py-3.5 px-3">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {student?.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {student?.memberId} • {student?.roleLabel}
                    </p>
                  </td>

                  <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                    {res.requestDate}
                  </td>

                  <td className="py-3.5 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        res.status === 'Ready for Pickup'
                          ? 'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                          : res.status === 'Waiting'
                          ? 'bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}
                    >
                      {res.status}
                    </span>
                    {res.pickupDeadline && (
                      <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 mt-1">
                        Hold until: {res.pickupDeadline}
                      </p>
                    )}
                  </td>

                  <td className="py-3.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {res.status === 'Waiting' && res.queuePosition === 1 && (
                        <button
                          onClick={() => processNextReservationInQueue(res.bookId)}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1"
                        >
                          <Play className="w-3 h-3" />
                          Allocate FIFO Copy
                        </button>
                      )}

                      {res.status === 'Ready for Pickup' && (
                        <button
                          onClick={() =>
                            borrowBook(res.bookId, res.userId, res.assignedCopyId)
                          }
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          Issue Held Copy
                        </button>
                      )}

                      {(res.status === 'Waiting' ||
                        res.status === 'Ready for Pickup') && (
                        <button
                          onClick={() => cancelReservation(res.id)}
                          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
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
