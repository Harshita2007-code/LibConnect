import React, { useState } from 'react';
import {
  FilePlus2,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function LibrarianRequestsPage() {
  const { bookRequests, updateBookRequestStatus, addBook } = useLibrary();

  const [noteInputs, setNoteInputs] = useState({});
  const [filterStatus, setFilterStatus] = useState('All');

  const filteredRequests = bookRequests.filter((r) => {
    if (filterStatus === 'All') return true;
    return r.status === filterStatus;
  });

  const handleDecision = (req, newStatus) => {
    const customNote =
      noteInputs[req.id] !== undefined ? noteInputs[req.id] : req.librarianNote;
    updateBookRequestStatus(req.id, newStatus, customNote);
  };

  const handleAddApprovedToInventory = (req) => {
    addBook({
      title: req.title,
      author: req.author,
      isbn: req.isbn !== 'Not specified' ? req.isbn : '978-1098155000',
      category: req.subject || 'Computer Science',
      difficulty: 'Intermediate',
      description: `Acquired via Campus Purchase Request (${req.userName}): ${req.reason}`,
      hasDigital: true,
      accessType: 'University Licensed',
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Acquisition & Collection Development
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Student & Faculty Book Requests
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            Review submitted purchase requests, record decision notes, and update acquisition status. Changes reflect immediately in the student portal.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', 'Pending', 'Under Review', 'Approved', 'Rejected'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                filterStatus === st
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredRequests.map((req) => {
          const statusStyle = {
            Pending:
              'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
            'Under Review':
              'bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-300',
            Approved:
              'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
            Rejected:
              'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
          }[req.status];

          const currentNoteValue =
            noteInputs[req.id] !== undefined
              ? noteInputs[req.id]
              : req.librarianNote || '';

          return (
            <div
              key={req.id}
              className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-pastel-blue text-blue-900 dark:bg-sky-950 dark:text-sky-200">
                      {req.subject}
                    </span>
                    <span className="text-xs text-slate-500">
                      Submitted by <strong>{req.userName}</strong> ({req.userRole}) on{' '}
                      {req.createdAt}
                    </span>
                    <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                      • Urgency: {req.urgency}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                    {req.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Author: {req.author} • ISBN: {req.isbn}
                  </p>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold self-start ${statusStyle}`}
                >
                  {req.status}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                <strong>Member Justification:</strong> "{req.reason}"
              </div>

              {/* Decision Note & Action Buttons */}
              <div className="pt-2 flex flex-col md:flex-row items-stretch md:items-center gap-3">
                <input
                  type="text"
                  value={currentNoteValue}
                  onChange={(e) =>
                    setNoteInputs({ ...noteInputs, [req.id]: e.target.value })
                  }
                  placeholder="Enter librarian decision note (e.g., Ordered 3 copies from vendor; ETA Nov 5)..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                />

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleDecision(req, 'Under Review')}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-pastel-peach text-amber-950 dark:bg-amber-950 dark:text-amber-200 border border-amber-300/70 dark:border-amber-800"
                  >
                    Mark Under Review
                  </button>
                  <button
                    onClick={() => handleDecision(req, 'Approved')}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    Approve Request
                  </button>
                  <button
                    onClick={() => handleDecision(req, 'Rejected')}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                  >
                    Reject
                  </button>
                  {req.status === 'Approved' && (
                    <button
                      onClick={() => handleAddApprovedToInventory(req)}
                      className="px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add to Inventory
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
