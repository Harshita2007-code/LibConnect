import React, { useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  MapPin,
  BookOpen,
  TabletSmartphone,
  Clock,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ListPlus,
  FilePlus2,
  StickyNote,
  Send,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

import useBasePath from '../../hooks/useBasePath';
export default function BookDetailsPage() {
  const base = useBasePath();
  const { bookId } = useParams();
  const navigate = useNavigate();
  const rescueRef = useRef(null);

  const {
    books,
    currentUser,
    loans,
    reservations,
    readingProgress,
    notes,
    readingLists,
    subscription,
    getBookStats,
    getRescueAlternatives,
    borrowBook,
    reserveBook,
    toggleBookInList,
    addNote,
    submitBookRequest,
    updateSubscription,
  } = useLibrary();

  const book = books.find((b) => b.id === bookId);

  const [listDropdownOpen, setListDropdownOpen] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');

  // Book Request Form state
  const [reqTitle, setReqTitle] = useState('');
  const [reqAuthor, setReqAuthor] = useState('');
  const [reqSubject, setReqSubject] = useState(book?.category || 'Computer Science');
  const [reqReason, setReqReason] = useState('');

  if (!book) {
    return (
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Book Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">
          The requested book ID does not exist in the catalogue.
        </p>
        <Link
          to={`${base}/explore`}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Explore Library
        </Link>
      </div>
    );
  }

  const stats = getBookStats(book);
  const rescueAlternatives = getRescueAlternatives(book, 4);
  const bookProgress = readingProgress[book.id];
  const bookNotes = notes.filter((n) => n.bookId === book.id);

  const userActiveLoanForBook = loans.find(
    (l) =>
      l.bookId === book.id &&
      l.userId === currentUser.id &&
      (l.status === 'Active' || l.status === 'Overdue')
  );

  const userActiveResForBook = reservations.find(
    (r) =>
      r.bookId === book.id &&
      r.userId === currentUser.id &&
      (r.status === 'Waiting' || r.status === 'Ready for Pickup')
  );

  const queueForBook = reservations.filter(
    (r) => r.bookId === book.id && r.status === 'Waiting'
  );

  const scrollToRescue = () => {
    rescueRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveQuickNote = (e) => {
    e.preventDefault();
    if (!newNoteTitle.trim() || !newNoteContent.trim()) return;
    addNote({
      bookId: book.id,
      chapterTitle: 'Book Overview Note',
      title: newNoteTitle.trim(),
      content: newNoteContent.trim(),
      tags: [book.category],
    });
    setNewNoteTitle('');
    setNewNoteContent('');
  };

  const handleRequestSubmit = (e) => {
    e.preventDefault();
    if (!reqTitle.trim() || !reqReason.trim()) return;
    submitBookRequest({
      title: reqTitle.trim(),
      author: reqAuthor.trim(),
      subject: reqSubject,
      reason: reqReason.trim(),
    });
    setReqTitle('');
    setReqAuthor('');
    setReqReason('');
    setShowRequestModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalogue
        </button>

        <span className="text-xs text-slate-400 font-mono">
          Call No: {book.location.callNumber} • ISBN: {book.isbn}
        </span>
      </div>

      {/* Main Book Header & Unified LibConnect Flex Access Card */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Cover & Metadata */}
          <div className="lg:col-span-8 flex flex-col sm:flex-row items-start gap-6">
            <BookCover book={book} size="xl" className="mx-auto sm:mx-0" />

            <div className="flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-pastel-blue text-blue-900 dark:bg-sky-950 dark:text-sky-200">
                  {book.category}
                </span>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {book.difficulty} Level
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {book.rating} ({book.reviewCount} reviews)
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
                  {book.title}
                </h1>
                {book.subtitle && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    {book.subtitle}
                  </p>
                )}
                <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 mt-1.5">
                  by {book.author} • {book.publisher} ({book.publishedYear}, {book.edition})
                </p>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {book.description}
              </p>

              {/* Subjects & Tags */}
              <div className="pt-2 flex flex-wrap gap-1.5">
                {(book.subjects || []).map((subj) => (
                  <span
                    key={subj}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F5F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                  >
                    {subj}
                  </span>
                ))}
                {(book.tags || []).map((tg) => (
                  <span
                    key={tg}
                    className="px-2 py-1 rounded-lg text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-800/50"
                  >
                    #{tg}
                  </span>
                ))}
              </div>

              {/* Physical Shelf Coordinates */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>
                    <strong>Shelf Location:</strong> {book.location.floor}, {book.location.section} —{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {book.location.rack}, {book.location.shelf}
                    </span>
                  </span>
                </div>
                <span>• {book.pages} pages</span>
              </div>
            </div>
          </div>

          {/* Right: LibConnect Flex Unified Access Matrix */}
          <div className="lg:col-span-4 bg-[#F5F3EE] dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  LibConnect Flex Access
                </span>
                {stats.isPhysicallyAvailable ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {stats.availableCopies} of {stats.totalCopies} Available
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    0 of {stats.totalCopies} Available
                  </span>
                )}
              </div>

              {/* Supported Access Methods Summary */}
              <div className="mt-3.5 space-y-2 text-xs">
                <div className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    1. Physical Borrowing
                  </span>
                  <span
                    className={`font-semibold ${
                      stats.isPhysicallyAvailable
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {stats.isPhysicallyAvailable
                      ? `${stats.availableCopies} On Shelf`
                      : `All ${stats.issuedCopies} Issued`}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    2. FIFO Queue Reservation
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {queueForBook.length} in queue
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    3. Authorised Digital Edition
                  </span>
                  <span
                    className={`font-semibold ${
                      stats.hasDigital
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {stats.hasDigital ? book.digitalAccess.accessType : 'Print Only'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    4. Rescue & Alternatives
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {rescueAlternatives.length} Verified Matches
                  </span>
                </div>
              </div>
            </div>

            {/* Primary Actions Stack */}
            <div className="space-y-2.5 pt-2">
              {userActiveLoanForBook ? (
                <div className="p-3 rounded-xl bg-pastel-mint/70 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 font-medium">
                  You currently have Copy <strong>{userActiveLoanForBook.accessionNumber}</strong> borrowed (Due {userActiveLoanForBook.dueDate}).
                </div>
              ) : stats.isPhysicallyAvailable ? (
                <button
                  onClick={() => borrowBook(book.id)}
                  className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  Borrow Physical Copy Now
                </button>
              ) : (
                <div className="space-y-2">
                  {userActiveResForBook ? (
                    <div className="p-3 rounded-xl bg-pastel-lavender dark:bg-violet-950/60 border border-violet-200 dark:border-violet-800 text-xs text-violet-900 dark:text-violet-200 font-medium">
                      Reserved: You are <strong>#{userActiveResForBook.queuePosition}</strong> in the FIFO queue ({userActiveResForBook.status}).
                    </div>
                  ) : (
                    <button
                      onClick={() => reserveBook(book.id)}
                      className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 transition-colors flex items-center justify-center gap-2"
                    >
                      <Clock className="w-4 h-4" />
                      Reserve Physical Copy (Queue #{queueForBook.length + 1})
                    </button>
                  )}

                  <button
                    onClick={scrollToRescue}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-pastel-peach hover:bg-amber-200/80 text-amber-950 dark:bg-amber-950/80 dark:text-amber-200 border border-amber-300/80 dark:border-amber-800 transition-colors flex items-center justify-center gap-2"
                  >
                    <Layers className="w-4 h-4" />
                    Find Available Alternatives ({rescueAlternatives.length})
                  </button>
                </div>
              )}

              {/* Digital Reader Action */}
              {stats.hasDigital && (
                <div>
                  {stats.requiresPlusForDigital && subscription.plan !== 'plus' ? (
                    <div className="p-3 rounded-xl bg-pastel-lavender/60 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 space-y-2">
                      <p className="text-xs font-medium text-violet-900 dark:text-violet-200 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>Licensed under LibConnect Plus Digital Collection</span>
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateSubscription('plus')}
                          className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                        >
                          Unlock Plus (Demo Switch)
                        </button>
                        <button
                          onClick={() => navigate(`${base}/reader/${book.id}`)}
                          className="py-2 px-3 rounded-lg text-xs font-semibold bg-[#FAF8F4] dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                        >
                          Preview
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => navigate(`${base}/reader/${book.id}`)}
                      className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold bg-pastel-lavender hover:bg-violet-200/70 text-violet-900 dark:bg-violet-950 dark:text-violet-200 border border-violet-200 dark:border-violet-800 transition-colors flex items-center justify-center gap-2"
                    >
                      <TabletSmartphone className="w-4 h-4" />
                      Read Online in Flex Reader
                      {bookProgress?.progressPercent > 0 && (
                        <span className="text-[11px] opacity-80">
                          ({bookProgress.progressPercent}%)
                        </span>
                      )}
                    </button>
                  )}
                </div>
              )}

              {/* Add to Reading List Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setListDropdownOpen((o) => !o)}
                  className="w-full py-2 px-3 rounded-xl text-xs font-semibold bg-[#FAF8F4] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 flex items-center justify-center gap-1.5"
                >
                  <ListPlus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Add to Reading List
                </button>

                {listDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl p-2 z-20 space-y-1">
                    {readingLists.map((list) => {
                      const inList = list.bookIds.includes(book.id);
                      return (
                        <button
                          key={list.id}
                          onClick={() => {
                            toggleBookInList(list.id, book.id);
                            setListDropdownOpen(false);
                          }}
                          className="w-full px-3 py-2 text-left text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-between"
                        >
                          <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                            {list.name}
                          </span>
                          <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                            {inList ? '✓ Saved' : '+ Add'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FEATURE THREE: LIBCONNECT RESCUE & DISCOVER PANEL */}
      <div
        id="rescue"
        ref={rescueRef}
        className={`rounded-2xl p-6 sm:p-7 border transition-all ${
          !stats.isPhysicallyAvailable
            ? 'bg-gradient-to-br from-amber-50/90 via-white to-indigo-50/40 dark:from-amber-950/30 dark:via-[#14261E] dark:to-indigo-950/20 border-amber-300/90 dark:border-amber-700/70 shadow-sm'
            : 'bg-[#FAF8F4] dark:bg-[#14261E] border-slate-200/90 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-300 mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>LibConnect Rescue & Discover Engine</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {!stats.isPhysicallyAvailable
                ? `All Physical Copies of "${book.title}" Are Currently Unavailable`
                : `Related & Alternative Resources for "${book.title}"`}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {!stats.isPhysicallyAvailable
                ? 'Don’t pause your study session—here are verified alternatives matched by subject, tags, and difficulty level with immediate physical or authorised digital access.'
                : 'Explore deterministically matched books covering the same subjects, related topics, and foundational prerequisites.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!stats.isPhysicallyAvailable && !userActiveResForBook && (
              <button
                onClick={() => reserveBook(book.id)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
              >
                Reserve Original Book
              </button>
            )}
            <button
              onClick={() => {
                setReqSubject(book.category);
                setShowRequestModal(true);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
            >
              <FilePlus2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              Request Additional Copy / New Title
            </button>
          </div>
        </div>

        {/* Recommended Alternatives Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rescueAlternatives.map(({ book: altBook, reasons, stats: altStats }) => (
            <div
              key={altBook.id}
              className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 flex flex-col justify-between gap-4 hover:border-indigo-300 transition-all"
            >
              <div className="flex items-start gap-3.5">
                <div
                  onClick={() => navigate(`${base}/book/${altBook.id}`)}
                  className="cursor-pointer"
                >
                  <BookCover book={altBook} size="sm" />
                </div>

                <div className="flex-1 min-w-0">
                  {/* Why Recommended Badges */}
                  <div className="flex flex-wrap gap-1 mb-1.5">
                    {reasons.map((reason, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-pastel-lavender/80 text-violet-900 dark:bg-violet-950/90 dark:text-violet-200"
                      >
                        ✓ {reason}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={`${base}/book/${altBook.id}`}
                    className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 line-clamp-1"
                  >
                    {altBook.title}
                  </Link>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {altBook.author} • {altBook.difficulty}
                  </p>

                  {/* Availability & Digital Status of Alternative */}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {altStats.isPhysicallyAvailable ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pastel-mint text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {altStats.availableCopies} Physical Available ({altBook.location.rack})
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                        Physical Issued
                      </span>
                    )}

                    {altStats.hasDigital && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-pastel-blue text-blue-800 dark:bg-sky-950 dark:text-sky-300">
                        Digital ({altBook.digitalAccess.accessType})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-700/70 flex items-center justify-between gap-2">
                <Link
                  to={`${base}/book/${altBook.id}`}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Open Alternative →
                </Link>

                <div className="flex items-center gap-2">
                  {altStats.hasDigital && (
                    <button
                      onClick={() => navigate(`${base}/reader/${altBook.id}`)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-pastel-lavender/80 text-violet-900 dark:bg-violet-950 dark:text-violet-200"
                    >
                      Read Digital
                    </button>
                  )}
                  {altStats.isPhysicallyAvailable && (
                    <button
                      onClick={() => borrowBook(altBook.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      Borrow Alternative
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Physical Copies & Shelf Breakdown + Personal Book Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Physical Copies Table (7 Cols) */}
        <div className="lg:col-span-7 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Physical Copies & Shelf Holdings ({book.copies.length})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Location: {book.location.floor} • {book.location.section} • {book.location.rack},{' '}
            {book.location.shelf}
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px]">
                  <th className="py-2.5 px-3">Accession No.</th>
                  <th className="py-2.5 px-3">Shelf / Rack</th>
                  <th className="py-2.5 px-3">Condition</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {book.copies.map((copy) => {
                  const statusBadge = {
                    Available:
                      'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300',
                    Issued:
                      'bg-pastel-peach text-amber-900 dark:bg-amber-950 dark:text-amber-300',
                    Reserved:
                      'bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-300',
                    Damaged:
                      'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
                    Lost: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
                  }[copy.status];

                  return (
                    <tr key={copy.copyId}>
                      <td className="py-3 px-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {copy.accessionNumber}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {book.location.rack}, {book.location.shelf}
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        {copy.condition}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${statusBadge}`}
                        >
                          {copy.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {copy.status === 'Available' && !userActiveLoanForBook ? (
                          <button
                            onClick={() =>
                              borrowBook(book.id, currentUser.id, copy.copyId)
                            }
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                          >
                            Borrow This Copy
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            {copy.notes || copy.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Personal Notes for This Book (5 Cols) */}
        <div className="lg:col-span-5 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <StickyNote className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                My StudyMate Notes ({bookNotes.length})
              </h3>
              <Link
                to={`${base}/studymate`}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Open StudyMate →
              </Link>
            </div>

            <div className="space-y-2.5 mb-4 max-h-48 overflow-y-auto">
              {bookNotes.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-3">
                  No personal notes saved for this book yet. Add one below!
                </p>
              ) : (
                bookNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {note.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      {note.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <form onSubmit={handleSaveQuickNote} className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <input
              type="text"
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              placeholder="Note heading (e.g., Key takeaway from Ch. 1)..."
              className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              required
            />
            <textarea
              rows={2}
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              placeholder="Write your study note..."
              className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
              required
            />
            <button
              type="submit"
              className="w-full py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              Save Note to StudyMate
            </button>
          </form>
        </div>
      </div>

      {/* Book Purchase Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Submit Book Purchase Request
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Can't find a suitable available copy or alternative? Request a new acquisition for the library.
            </p>

            <form onSubmit={handleRequestSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Requested Book Title *
                </label>
                <input
                  type="text"
                  value={reqTitle}
                  onChange={(e) => setReqTitle(e.target.value)}
                  placeholder={`e.g., Additional copy of ${book.title}`}
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Author (if known)
                </label>
                <input
                  type="text"
                  value={reqAuthor}
                  onChange={(e) => setReqAuthor(e.target.value)}
                  placeholder={book.author}
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject Area *
                </label>
                <select
                  value={reqSubject}
                  onChange={(e) => setReqSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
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
                  Academic Reason *
                </label>
                <textarea
                  rows={3}
                  value={reqReason}
                  onChange={(e) => setReqReason(e.target.value)}
                  placeholder="Explain why this book or additional copy is needed for your course or research..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  required
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRequestModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
