import React, { useState } from 'react';
import {
  FilePlus2,
  Send,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function StudentRequestsPage() {
  const { currentUser, bookRequests, submitBookRequest } = useLibrary();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [isbn, setIsbn] = useState('');
  const [urgency, setUrgency] = useState('Medium');
  const [reason, setReason] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !reason.trim()) return;
    submitBookRequest({
      title: title.trim(),
      author: author.trim(),
      subject,
      isbn: isbn.trim(),
      urgency,
      reason: reason.trim(),
    });
    setTitle('');
    setAuthor('');
    setIsbn('');
    setReason('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          LibConnect Rescue & Discover — Acquisition Desk
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Book Purchase Requests
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          Suggest new textbooks, research monographs, or additional copies for high-demand courses. Submitted requests appear immediately in the Librarian Dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Cols: Request Form */}
        <div className="lg:col-span-5 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <FilePlus2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Submit New Book Request
          </h2>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Book Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Systems Performance: Enterprise and the Cloud"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Author (if known)
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g., Brendan Gregg"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject Category *
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Data Science & AI">Data Science & AI</option>
                  <option value="Physics & Engineering">Physics & Engineering</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Economics & Management">Economics & Management</option>
                  <option value="Literature & Philosophy">Literature & Philosophy</option>
                  <option value="Design & HCI">Design & HCI</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Course Urgency
                </label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="Low">Low (General Interest)</option>
                  <option value="Medium">Medium (Course Supplemental)</option>
                  <option value="High">High (Core Syllabus / Thesis)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ISBN / Edition (Optional)
              </label>
              <input
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                placeholder="978-0136820154"
                className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Reason for Request *
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain how this title supports your coursework, lab, or department research..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              Submit Request to Librarian
            </button>
          </form>
        </div>

        {/* Right 7 Cols: Submitted Requests & Live Status */}
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Campus Acquisition Requests ({bookRequests.length})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Status updates and decision notes from the Librarian Dashboard appear here in real time.
          </p>

          <div className="space-y-3.5">
            {bookRequests.map((req) => {
              const statusBadge = {
                Pending:
                  'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
                'Under Review':
                  'bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-300',
                Approved:
                  'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
                Rejected:
                  'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
              }[req.status];

              return (
                <div
                  key={req.id}
                  className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                        {req.subject}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">•</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Requested by {req.userName} ({req.createdAt})
                      </span>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusBadge}`}
                    >
                      {req.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {req.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Author: {req.author} • Urgency: {req.urgency}
                    </p>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    "{req.reason}"
                  </p>

                  {req.librarianNote && (
                    <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-slate-900/80 border border-indigo-200/70 dark:border-indigo-800/60 text-xs text-slate-700 dark:text-slate-300">
                      <strong className="text-indigo-600 dark:text-indigo-400">
                        Librarian Decision Note ({req.updatedAt}):
                      </strong>{' '}
                      {req.librarianNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
