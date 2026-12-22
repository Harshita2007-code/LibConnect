import React, { useState } from 'react';
import {
  Megaphone,
  Plus,
  Edit3,
  Trash2,
  Pin,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

export default function LibrarianAnnouncementsPage() {
  const {
    announcements,
    addAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
  } = useLibrary();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Library Hours');
  const [pinned, setPinned] = useState(true);
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    if (editingId) {
      updateAnnouncement(editingId, {
        title: title.trim(),
        content: content.trim(),
        category,
        pinned,
      });
      setEditingId(null);
    } else {
      addAnnouncement({
        title: title.trim(),
        content: content.trim(),
        category,
        pinned,
      });
    }

    setTitle('');
    setContent('');
    setPinned(false);
  };

  const handleStartEdit = (ann) => {
    setEditingId(ann.id);
    setTitle(ann.title);
    setContent(ann.content);
    setCategory(ann.category);
    setPinned(Boolean(ann.pinned));
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Campus Communications
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Library Announcements Manager
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          Create, edit, or remove announcements. Active announcements appear immediately on the Student & Faculty Overview Dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form (5 Cols) */}
        <div className="lg:col-span-5 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            {editingId ? 'Edit Announcement' : 'Publish New Announcement'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Announcement Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Diwali & Mid-Semester Reading Hall Schedule"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              >
                <option value="Library Hours">Library Hours</option>
                <option value="New Resources">New Resources</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Events & Workshops">Events & Workshops</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Message Content *
              </label>
              <textarea
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write the full announcement details..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                required
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              Pin to top of Student Overview Dashboard
            </label>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {editingId ? 'Save Changes' : 'Publish Announcement'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle('');
                    setContent('');
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Published Announcements List (7 Cols) */}
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Published Announcements ({announcements.length})
          </h2>

          <div className="space-y-3.5">
            {announcements.map((ann) => (
              <div
                key={ann.id}
                className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-200">
                      {ann.category}
                    </span>
                    {ann.pinned && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400">
                      • {ann.createdAt}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStartEdit(ann)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteAnnouncement(ann.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {ann.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {ann.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
