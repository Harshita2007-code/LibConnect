import React, { useState, useMemo } from 'react';
import {
  PackageSearch,
  Plus,
  Search,
  Edit3,
  Layers,
  MapPin,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

export default function LibrarianInventoryPage() {
  const {
    books,
    getBookStats,
    addBook,
    updateBook,
    addPhysicalCopy,
    updatePhysicalCopy,
  } = useLibrary();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Modals state
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [managingCopiesBookId, setManagingCopiesBookId] = useState(null);

  // Add Book Form
  const [newBookForm, setNewBookForm] = useState({
    title: '',
    author: '',
    isbn: '',
    category: 'Computer Science',
    difficulty: 'Intermediate',
    floor: '2nd Floor',
    section: 'CS & Systems Engineering',
    rack: 'Rack C-02',
    shelf: 'Shelf 1',
    callNumber: '005.1 NEW',
    initialAccession: '',
    hasDigital: true,
    accessType: 'University Licensed',
    description: '',
  });

  // Add Copy Form inside Manage Copies Modal
  const [newAccNumber, setNewAccNumber] = useState('');
  const [newCopyCondition, setNewCopyCondition] = useState('New');
  const [newCopyNotes, setNewCopyNotes] = useState('');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(books.map((b) => b.category)))],
    [books]
  );

  const filteredBooks = useMemo(() => {
    return books.filter((b) => {
      if (categoryFilter !== 'All' && b.category !== categoryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = b.title.toLowerCase().includes(q);
        const matchAuthor = b.author.toLowerCase().includes(q);
        const matchAcc = b.copies.some((c) =>
          c.accessionNumber.toLowerCase().includes(q)
        );
        const matchRack = b.location.rack.toLowerCase().includes(q);
        if (!matchTitle && !matchAuthor && !matchAcc && !matchRack) return false;
      }
      return true;
    });
  }, [books, categoryFilter, searchQuery]);

  const activeCopiesBook = books.find((b) => b.id === managingCopiesBookId);

  const handleCreateBook = async (e) => {
    e.preventDefault();
    if (!newBookForm.title.trim() || !newBookForm.author.trim()) return;
    const created = await addBook(newBookForm);
    if (!created) return; // keep the form open so the librarian can correct it
    setShowAddBookModal(false);
    setNewBookForm({
      ...newBookForm,
      title: '',
      author: '',
      isbn: '',
      description: '',
      initialAccession: '',
    });
  };

  const handleSaveBookEdit = (e) => {
    e.preventDefault();
    if (!editingBook) return;
    updateBook(editingBook.id, {
      title: editingBook.title,
      author: editingBook.author,
      category: editingBook.category,
      difficulty: editingBook.difficulty,
      location: editingBook.location,
    });
    setEditingBook(null);
  };

  const handleAddCopySubmit = async (e) => {
    e.preventDefault();
    if (!activeCopiesBook) return;
    // Blank accession number = the server assigns the next ACC-<year>-#### number.
    const ok = await addPhysicalCopy(activeCopiesBook.id, {
      accessionNumber: newAccNumber.trim() || undefined,
      condition: newCopyCondition,
      notes: newCopyNotes.trim(),
    });
    if (ok) {
      setNewAccNumber('');
      setNewCopyNotes('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Cataloguing & Holdings Control
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Book Inventory & Physical Copy Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Add or edit catalogue records, assign accession numbers, update shelf/rack locations, and record damaged or lost copies.
            </p>
          </div>

          <button
            onClick={() => setShowAddBookModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs self-start md:self-center shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add New Book Title
          </button>
        </div>

        {/* Search & Category Filter */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search inventory by title, author, accession number (e.g., ACC-2026-0101), or rack..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 uppercase tracking-wider text-[11px]">
              <th className="py-3 px-3">Book Record</th>
              <th className="py-3 px-3">Category & Call No.</th>
              <th className="py-3 px-3">Shelf / Rack Location</th>
              <th className="py-3 px-3">Physical Copies Breakdown</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredBooks.map((book) => {
              const stats = getBookStats(book);
              return (
                <tr key={book.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-3">
                      <BookCover book={book} size="xs" />
                      <div>
                        <p className="font-bold text-sm text-slate-900 dark:text-white">
                          {book.title}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          {book.author} • ISBN: {book.isbn}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-3">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400 block">
                      {book.category}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {book.location.callNumber}
                    </span>
                  </td>

                  <td className="py-3.5 px-3">
                    <p className="font-semibold text-slate-800 dark:text-slate-200">
                      {book.location.rack}, {book.location.shelf}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {book.location.floor} • {book.location.section}
                    </p>
                  </td>

                  <td className="py-3.5 px-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                        {stats.availableCopies} Avail
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                        {stats.issuedCopies} Issued
                      </span>
                      {stats.reservedCopies > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-300">
                          {stats.reservedCopies} Held
                        </span>
                      )}
                      {stats.damagedCopies > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                          {stats.damagedCopies} Damaged/Lost
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setManagingCopiesBookId(book.id)}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800"
                      >
                        Manage Copies ({book.copies.length})
                      </button>
                      <button
                        onClick={() =>
                          setEditingBook({
                            ...book,
                            location: { ...book.location },
                          })
                        }
                        title="Edit book & shelf location"
                        className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL 1: Manage Individual Physical Copies */}
      {activeCopiesBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-3xl w-full p-6 shadow-2xl max-h-[85vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-700 pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">
                  Physical Holdings & Accession Manager
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {activeCopiesBook.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Shelf Location: {activeCopiesBook.location.floor} • {activeCopiesBook.location.rack},{' '}
                  {activeCopiesBook.location.shelf}
                </p>
              </div>
              <button
                onClick={() => setManagingCopiesBookId(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Existing Copies Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 uppercase text-[11px]">
                    <th className="py-2 px-3">Accession Number</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Condition</th>
                    <th className="py-2 px-3">Conservation Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {activeCopiesBook.copies.map((copy) => (
                    <tr key={copy.copyId}>
                      <td className="py-2.5 px-3 font-mono font-bold text-slate-900 dark:text-white">
                        {copy.accessionNumber}
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={copy.status}
                          onChange={(e) =>
                            updatePhysicalCopy(activeCopiesBook.id, copy.copyId, {
                              status: e.target.value,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                        >
                          <option value="Available">Available</option>
                          <option value="Issued">Issued</option>
                          <option value="Reserved">Reserved</option>
                          <option value="Damaged">Damaged</option>
                          <option value="Lost">Lost</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <select
                          value={copy.condition}
                          onChange={(e) =>
                            updatePhysicalCopy(activeCopiesBook.id, copy.copyId, {
                              condition: e.target.value,
                            })
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                        >
                          <option value="New">New</option>
                          <option value="Good">Good</option>
                          <option value="Fair">Fair</option>
                          <option value="Damaged">Damaged</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          defaultValue={copy.notes || ''}
                          onBlur={(e) =>
                            updatePhysicalCopy(activeCopiesBook.id, copy.copyId, {
                              notes: e.target.value,
                            })
                          }
                          placeholder="Add conservation/damage note..."
                          className="w-full px-2.5 py-1 rounded-lg bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Add New Physical Copy Form */}
            <form
              onSubmit={handleAddCopySubmit}
              className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 space-y-3"
            >
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                + Assign New Physical Copy Accession Number
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newAccNumber}
                  onChange={(e) => setNewAccNumber(e.target.value)}
                  placeholder="Accession (leave blank to auto-assign)"
                  className="px-3 py-2 rounded-xl bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
                />
                <select
                  value={newCopyCondition}
                  onChange={(e) => setNewCopyCondition(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <option value="New">Condition: New</option>
                  <option value="Good">Condition: Good</option>
                  <option value="Fair">Condition: Fair</option>
                </select>
                <input
                  type="text"
                  value={newCopyNotes}
                  onChange={(e) => setNewCopyNotes(e.target.value)}
                  placeholder="Optional copy note..."
                  className="px-3 py-2 rounded-xl bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Add Physical Copy to Shelf
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Edit Book & Shelf/Rack Location */}
      {editingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Edit Book Record & Shelf Coordinates
            </h3>
            <form onSubmit={handleSaveBookEdit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={editingBook.title}
                  onChange={(e) =>
                    setEditingBook({ ...editingBook, title: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Author
                </label>
                <input
                  type="text"
                  value={editingBook.author}
                  onChange={(e) =>
                    setEditingBook({ ...editingBook, author: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Section
                  </label>
                  <input
                    type="text"
                    value={editingBook.location.section}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        location: { ...editingBook.location, section: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Rack
                  </label>
                  <input
                    type="text"
                    value={editingBook.location.rack}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        location: { ...editingBook.location, rack: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Shelf
                  </label>
                  <input
                    type="text"
                    value={editingBook.location.shelf}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        location: { ...editingBook.location, shelf: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  />
                </div>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Add New Book to Catalogue */}
      {showAddBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[88vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Add New Book Title to Catalogue
            </h3>
            <form onSubmit={handleCreateBook} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={newBookForm.title}
                  onChange={(e) =>
                    setNewBookForm({ ...newBookForm, title: e.target.value })
                  }
                  placeholder="Book title"
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Author *
                  </label>
                  <input
                    type="text"
                    value={newBookForm.author}
                    onChange={(e) =>
                      setNewBookForm({ ...newBookForm, author: e.target.value })
                    }
                    placeholder="Author name"
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Initial Copy Accession (optional)
                  </label>
                  <input
                    type="text"
                    value={newBookForm.initialAccession}
                    onChange={(e) =>
                      setNewBookForm({
                        ...newBookForm,
                        initialAccession: e.target.value,
                      })
                    }
                    placeholder="Leave blank to auto-assign"
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={newBookForm.category}
                    onChange={(e) =>
                      setNewBookForm({ ...newBookForm, category: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Data Science & AI">Data Science & AI</option>
                    <option value="Physics & Engineering">Physics & Engineering</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Economics & Management">Economics & Management</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={newBookForm.difficulty}
                    onChange={(e) =>
                      setNewBookForm({ ...newBookForm, difficulty: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newBookForm.rack}
                  onChange={(e) =>
                    setNewBookForm({ ...newBookForm, rack: e.target.value })
                  }
                  placeholder="Rack C-02"
                  className="px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                />
                <input
                  type="text"
                  value={newBookForm.shelf}
                  onChange={(e) =>
                    setNewBookForm({ ...newBookForm, shelf: e.target.value })
                  }
                  placeholder="Shelf 1"
                  className="px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                />
                <input
                  type="text"
                  value={newBookForm.callNumber}
                  onChange={(e) =>
                    setNewBookForm({ ...newBookForm, callNumber: e.target.value })
                  }
                  placeholder="Call No."
                  className="px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newBookForm.description}
                  onChange={(e) =>
                    setNewBookForm({ ...newBookForm, description: e.target.value })
                  }
                  placeholder="Summary of the book..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddBookModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
                >
                  Create Book Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
