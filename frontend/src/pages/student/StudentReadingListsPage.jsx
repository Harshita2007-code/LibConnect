import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ListChecks,
  Plus,
  Trash2,
  BookOpen,
  TabletSmartphone,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

import useBasePath from '../../hooks/useBasePath';
export default function StudentReadingListsPage() {
  const base = useBasePath();
  const {
    books,
    readingLists,
    toggleBookInList,
    createReadingList,
    getBookStats,
  } = useLibrary();

  const navigate = useNavigate();

  const [selectedListId, setSelectedListId] = useState(readingLists[0]?.id || 'rl-1');
  const [newListName, setNewListName] = useState('');
  const [newListDesc, setNewListDesc] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const activeList =
    readingLists.find((l) => l.id === selectedListId) || readingLists[0];

  const listBooks = (activeList?.bookIds || [])
    .map((id) => books.find((b) => b.id === id))
    .filter(Boolean);

  const handleCreateList = (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    const created = createReadingList(newListName.trim(), newListDesc.trim());
    setSelectedListId(created.id);
    setNewListName('');
    setNewListDesc('');
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Personal Collections
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            My Reading Lists & Saved Collections
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            Organize books by course, research topic, or semester exam preparation.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white self-start sm:self-center shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Reading List
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Lists Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          {readingLists.map((list) => {
            const isSelected = list.id === activeList?.id;
            return (
              <button
                key={list.id}
                onClick={() => setSelectedListId(list.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-[#FAF8F4] dark:bg-[#14261E] ring-1 ring-indigo-600 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-[#FAF8F4]/80 dark:bg-[#14261E]/70 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {list.name}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-pastel-blue text-blue-900 dark:bg-sky-950 dark:text-sky-200">
                    {list.bookIds.length} books
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {list.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active List Books (8 cols) */}
        <div className="lg:col-span-8 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
          <div className="pb-4 mb-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {activeList?.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {activeList?.description}
              </p>
            </div>
            <Link
              to={`${base}/explore`}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              + Add Books from Catalogue
            </Link>
          </div>

          {listBooks.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No books in this reading list yet. Open any book in Explore Library and click "Add to Reading List".
            </div>
          ) : (
            <div className="space-y-3.5">
              {listBooks.map((book) => {
                const stats = getBookStats(book);
                return (
                  <div
                    key={book.id}
                    className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <BookCover book={book} size="sm" />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                          {book.category}
                        </span>
                        <Link
                          to={`${base}/book/${book.id}`}
                          className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 block"
                        >
                          {book.title}
                        </Link>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          by {book.author} • {book.location.rack}, {book.location.shelf}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              stats.isPhysicallyAvailable
                                ? 'bg-pastel-mint text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {stats.isPhysicallyAvailable
                              ? `${stats.availableCopies} Physical Available`
                              : 'Physical Issued (Rescue Ready)'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-center">
                      {stats.hasDigital && (
                        <button
                          onClick={() => navigate(`${base}/reader/${book.id}`)}
                          className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-200 flex items-center gap-1"
                        >
                          <TabletSmartphone className="w-3.5 h-3.5" />
                          Read
                        </button>
                      )}
                      <Link
                        to={`${base}/book/${book.id}`}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FAF8F4] dark:bg-slate-700 border border-slate-200 dark:border-slate-600"
                      >
                        Details
                      </Link>
                      <button
                        onClick={() => toggleBookInList(activeList.id, book.id)}
                        title="Remove from list"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Create List Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Create New Reading List
            </h3>
            <form onSubmit={handleCreateList} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  List Name *
                </label>
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="e.g., Thesis Literature Review"
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newListDesc}
                  onChange={(e) => setNewListDesc(e.target.value)}
                  placeholder="Short description of this reading list..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
                >
                  Create List
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
