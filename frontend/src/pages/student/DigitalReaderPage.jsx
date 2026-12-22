import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  List,
  StickyNote,
  Type,
  CheckCircle2,
  Sparkles,
  Lock,
  Plus,
  MapPin,
  AlignLeft,
  Maximize2,
  Minimize2,
  Palette,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import BookCover from '../../components/BookCover';

import useBasePath from '../../hooks/useBasePath';
export default function DigitalReaderPage() {
  const base = useBasePath();
  const { bookId } = useParams();
  const navigate = useNavigate();

  const {
    books,
    readingProgress,
    notes,
    subscription,
    getBookStats,
    updateReadingProgress,
    toggleBookmark,
    addNote,
    updateSubscription,
    addToast,
  } = useLibrary();

  const isPremium = subscription.plan === 'plus';

  const digitalBooks = useMemo(
    () => books.filter((b) => b.digitalAccess?.hasDigital),
    [books]
  );

  const activeBook = useMemo(() => {
    if (bookId) {
      const found = books.find((b) => b.id === bookId);
      if (found) return found;
    }
    return digitalBooks.find((b) => b.id === 'bk-3') || digitalBooks[0];
  }, [bookId, books, digitalBooks]);

  const progress = readingProgress[activeBook?.id] || {
    bookId: activeBook?.id,
    currentChapterIndex: 0,
    progressPercent: 25,
    status: 'Reading',
    fontSize: 18,
    bookmarks: [],
  };

  const [tocOpen, setTocOpen] = useState(true);
  const [notesPanelOpen, setNotesPanelOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [fontFamily, setFontFamily] = useState('serif'); // 'serif' | 'sans'
  const [lineSpacing, setLineSpacing] = useState('comfortable'); // 'compact' | 'comfortable' | 'relaxed'
  const [readerSurface, setReaderSurface] = useState('auto'); // 'auto' | 'sepia' | 'midnight'
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  if (!activeBook) return null;

  const stats = getBookStats(activeBook);

  const chapters = activeBook.chapters?.length
    ? activeBook.chapters
    : [
        {
          number: 1,
          title: 'Chapter 1: Foundations & Overview',
          readTime: '15 min',
          content: [
            activeBook.description,
            'This digital edition is provided through LibConnect Flex campus licensing.',
          ],
        },
      ];

  const currentChapterIndex = Math.min(
    chapters.length - 1,
    Math.max(0, progress.currentChapterIndex || 0)
  );
  const currentChapter = chapters[currentChapterIndex];
  const fontSize = progress.fontSize || 18;

  // Free users CANNOT read the whole book online:
  // Any chapter beyond Chapter 1 (index > 0) or any Plus-only book is locked for Free users
  const isChapterLockedForFree = !isPremium && currentChapterIndex > 0;
  const isBookPlusOnlyLocked =
    activeBook.digitalAccess?.accessType === 'LibConnect Plus' && !isPremium && currentChapterIndex > 0;
  const isLocked = isChapterLockedForFree || isBookPlusOnlyLocked;

  const isCurrentChapterBookmarked = (progress.bookmarks || []).some(
    (bm) => bm.chapterIndex === currentChapterIndex
  );

  const bookNotes = notes.filter((n) => n.bookId === activeBook.id);

  // Continue Reading Shelf items
  const continueShelf = useMemo(() => {
    return digitalBooks.slice(0, 6).map((b) => ({
      book: b,
      prog: readingProgress[b.id] || { progressPercent: 0, status: 'Unread' },
    }));
  }, [digitalBooks, readingProgress]);

  const handleSelectChapter = (idx) => {
    // Free users cannot progress past Chapter 1 sample preview percentage
    const rawPercent = Math.min(
      100,
      Math.round(((idx + 1) / chapters.length) * 100)
    );
    const allowedPercent = isPremium ? rawPercent : Math.min(25, rawPercent);

    updateReadingProgress(activeBook.id, {
      currentChapterIndex: idx,
      progressPercent: isPremium
        ? Math.max(progress.progressPercent || 0, allowedPercent)
        : Math.min(25, progress.progressPercent || 25),
      status: isPremium && allowedPercent === 100 ? 'Completed' : 'Reading',
    });
  };

  const handleFontSizeChange = (delta) => {
    const nextSize = Math.min(24, Math.max(14, fontSize + delta));
    updateReadingProgress(activeBook.id, { fontSize: nextSize });
  };

  const handleMarkCompleted = () => {
    if (!isPremium) {
      addToast(
        'Premium Mode Required',
        'error',
        'Free users can only read the sample preview online. Upgrade to LibConnect Plus to read and complete the full book.'
      );
      return;
    }
    updateReadingProgress(activeBook.id, {
      progressPercent: 100,
      status: 'Completed',
    });
  };

  const handleBookmarkClick = () => {
    if (!isPremium) {
      addToast(
        'Bookmarks Require Premium Mode',
        'error',
        'Core StudyMate Notes, Bookmarks & Chapter Checkups are available exclusively in LibConnect Plus.'
      );
      return;
    }
    toggleBookmark(
      activeBook.id,
      currentChapterIndex,
      `Ch ${currentChapter.number}: ${currentChapter.title}`,
      currentChapter.content?.[0]?.slice(0, 110) + '...'
    );
  };

  const handleAddChapterNote = (e) => {
    e.preventDefault();
    if (!isPremium) return;
    if (!noteTitle.trim() || !noteContent.trim()) return;
    addNote({
      bookId: activeBook.id,
      chapterTitle: `Ch ${currentChapter.number}: ${currentChapter.title}`,
      title: noteTitle.trim(),
      content: noteContent.trim(),
      tags: [activeBook.category, 'Flex Reader'],
    });
    setNoteTitle('');
    setNoteContent('');
  };

  const lineHeightClass = {
    compact: 'leading-normal',
    comfortable: 'leading-[1.85]',
    relaxed: 'leading-[2.15]',
  }[lineSpacing];

  const surfaceThemeClasses = {
    auto: 'bg-[#FAF8F4] dark:bg-[#14261E] text-[#1B3B2B] dark:text-slate-100 border-[#DDD6C7] dark:border-[#223E31]',
    sepia:
      'bg-[#FBF6EC] text-[#2C241B] border-[#E6DAC3] dark:bg-[#241E16] dark:text-[#EFE6D5] dark:border-[#3D3326]',
    midnight:
      'bg-[#0D1B15] text-slate-100 border-[#223E31]',
  }[readerSurface];

  // For Free users on Chapter 1, show only the first 2 preview paragraphs so they cannot read the whole chapter/book
  const displayedParagraphs = isPremium
    ? currentChapter.content || []
    : (currentChapter.content || []).slice(0, 2);

  return (
    <div className="space-y-5">
      {/* Free User Preview Notice Banner */}
      {!isPremium && (
        <div className="bg-[#F4E6D8]/70 dark:bg-[#1B3B2B] border border-[#B87D4B]/50 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#B87D4B] shrink-0 mt-0.5" />
            <div className="text-xs text-[#1B3B2B] dark:text-[#F5F3EE]">
              <strong>Free Plan Sample Preview Mode:</strong> Free users can only preview Chapter 1 online and cannot read the full book online. <strong>Core StudyMate Notes, Bookmarks &amp; Chapter Checkups</strong> and <strong>100% Full-Book Online Reading</strong> require <strong>LibConnect Plus (Premium Mode)</strong>.
            </div>
          </div>
          <button
            onClick={() => updateSubscription('plus')}
            className="px-4 py-2 rounded-full bg-[#B87D4B] hover:bg-[#C68B59] text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Unlock Premium Mode</span>
          </button>
        </div>
      )}

      {/* Continue Reading Shelf (Hidden in Focus Mode) */}
      {!focusMode && (
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2B5B43] dark:text-[#8BA88E]">
                LibConnect Flex — Unified Reading Hub
              </span>
              <h2 className="text-base font-bold text-[#1B3B2B] dark:text-white">
                Continue Reading Shelf &amp; Authorised Digital Editions
              </h2>
            </div>
            <Link
              to={`${base}/book/${activeBook.id}`}
              className="text-xs font-semibold text-[#2B5B43] dark:text-[#8BA88E] hover:underline"
            >
              View Physical Copy Details →
            </Link>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-1.5">
            {continueShelf.map(({ book: b, prog }) => {
              const isSelected = b.id === activeBook.id;
              const cappedPct = isPremium
                ? prog.progressPercent || 10
                : Math.min(25, prog.progressPercent || 15);
              return (
                <button
                  key={b.id}
                  onClick={() => navigate(`${base}/reader/${b.id}`)}
                  className={`shrink-0 w-60 text-left p-3 rounded-xl border transition-all flex items-center gap-3 ${
                    isSelected
                      ? 'border-[#2B5B43] bg-[#EAE4D7]/50 dark:bg-[#1B3B2B] ring-1 ring-[#2B5B43]'
                      : 'border-[#DDD6C7] dark:border-[#223E31] bg-[#F5F3EE] dark:bg-[#0D1B15]/60 hover:border-[#2B5B43]'
                  }`}
                >
                  <BookCover book={b} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#1B3B2B] dark:text-white truncate">
                      {b.title}
                    </p>
                    <p className="text-[10px] text-[#5C7463] dark:text-slate-400 truncate">
                      {isPremium ? 'Full Digital Edition' : 'Ch. 1 Sample Preview'}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2B5B43] rounded-full"
                          style={{ width: `${cappedPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-[#1B3B2B] dark:text-slate-300">
                        {cappedPct}%
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Reader Controls Toolbar */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <BookCover book={activeBook} size="xs" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#DCE6DD] text-[#1B3B2B]">
                {isPremium ? 'Full Book Unlocked (Plus)' : 'Sample Preview Only (Free Plan)'}
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-[#DCE6DD] text-[#1B3B2B] flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                Print: {stats.availableCopies}/{stats.totalCopies} Avail ({activeBook.location.rack})
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-bold text-[#1B3B2B] dark:text-white mt-1">
              {activeBook.title}
            </h1>
          </div>
        </div>

        {/* Reading Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* TOC Toggle */}
          <button
            onClick={() => setTocOpen((o) => !o)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
              tocOpen
                ? 'bg-[#EAE4D7] text-[#2B5B43] border-[#DDD6C7] dark:bg-[#1B3B2B] dark:text-[#8BA88E]'
                : 'bg-[#F5F3EE] dark:bg-[#0D1B15] text-[#1B3B2B] dark:text-slate-200 border-[#DDD6C7] dark:border-[#223E31]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Chapters
          </button>

          {/* Font Size Controls */}
          <div className="flex items-center rounded-xl border border-[#DDD6C7] dark:border-[#223E31] bg-[#F5F3EE] dark:bg-[#0D1B15] p-0.5">
            <button
              onClick={() => handleFontSizeChange(-2)}
              title="Decrease font size"
              className="px-2.5 py-1 text-xs font-bold text-[#1B3B2B] dark:text-slate-200 hover:bg-[#FAF8F4] dark:hover:bg-slate-800 rounded-lg"
            >
              A-
            </button>
            <span className="px-2 text-[11px] font-mono text-[#5C7463]">
              {fontSize}px
            </span>
            <button
              onClick={() => handleFontSizeChange(2)}
              title="Increase font size"
              className="px-2.5 py-1 text-xs font-bold text-[#1B3B2B] dark:text-slate-200 hover:bg-[#FAF8F4] dark:hover:bg-slate-800 rounded-lg"
            >
              A+
            </button>
          </div>

          {/* Line Spacing Toggle */}
          <button
            onClick={() =>
              setLineSpacing((s) =>
                s === 'compact'
                  ? 'comfortable'
                  : s === 'comfortable'
                  ? 'relaxed'
                  : 'compact'
              )
            }
            title="Cycle line spacing"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-[#1B3B2B] dark:text-slate-200 flex items-center gap-1 capitalize"
          >
            <AlignLeft className="w-3.5 h-3.5 text-[#2B5B43]" />
            {lineSpacing}
          </button>

          {/* Reading Theme Selector */}
          <button
            onClick={() =>
              setReaderSurface((r) =>
                r === 'auto' ? 'sepia' : r === 'sepia' ? 'midnight' : 'auto'
              )
            }
            title="Switch reading surface theme"
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-[#1B3B2B] dark:text-slate-200 flex items-center gap-1 capitalize"
          >
            <Palette className="w-3.5 h-3.5 text-[#2B5B43]" />
            {readerSurface === 'auto' ? 'Default' : readerSurface}
          </button>

          {/* Font Family Toggle */}
          <button
            onClick={() => setFontFamily((f) => (f === 'serif' ? 'sans' : 'serif'))}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-[#1B3B2B] dark:text-slate-200 flex items-center gap-1"
          >
            <Type className="w-3.5 h-3.5" />
            {fontFamily === 'serif' ? 'Serif' : 'Sans'}
          </button>

          {/* Bookmark Button (Premium Only) */}
          <button
            onClick={handleBookmarkClick}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
              isPremium && isCurrentChapterBookmarked
                ? 'bg-[#F4E6D8] text-[#1B3B2B] border-[#B87D4B]'
                : 'bg-[#F5F3EE] dark:bg-[#0D1B15] text-[#1B3B2B] dark:text-slate-200 border-[#DDD6C7] dark:border-[#223E31]'
            }`}
          >
            {!isPremium ? (
              <Lock className="w-3.5 h-3.5 text-[#B87D4B]" />
            ) : (
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  isCurrentChapterBookmarked ? 'fill-[#B87D4B] text-[#B87D4B]' : ''
                }`}
              />
            )}
            <span>{isPremium && isCurrentChapterBookmarked ? 'Saved' : 'Bookmark'}</span>
            {!isPremium && (
              <span className="px-1.5 py-0.2 rounded bg-[#B87D4B] text-white text-[9px] font-extrabold uppercase">
                Plus
              </span>
            )}
          </button>

          {/* Notes Drawer Trigger (Premium Only) */}
          <button
            onClick={() => setNotesPanelOpen((o) => !o)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
              notesPanelOpen
                ? 'bg-[#EAE4D7] text-[#2B5B43] border-[#DDD6C7]'
                : 'bg-[#F5F3EE] dark:bg-[#0D1B15] text-[#1B3B2B] dark:text-slate-200 border-[#DDD6C7] dark:border-[#223E31]'
            }`}
          >
            {!isPremium ? (
              <Lock className="w-3.5 h-3.5 text-[#B87D4B]" />
            ) : (
              <StickyNote className="w-3.5 h-3.5" />
            )}
            <span>Notes {isPremium ? `(${bookNotes.length})` : ''}</span>
            {!isPremium && (
              <span className="px-1.5 py-0.2 rounded bg-[#B87D4B] text-white text-[9px] font-extrabold uppercase">
                Plus
              </span>
            )}
          </button>

          {/* Focus Mode */}
          <button
            onClick={() => {
              setFocusMode((f) => {
                const next = !f;
                if (next) {
                  setTocOpen(false);
                  setNotesPanelOpen(false);
                }
                return next;
              });
            }}
            title="Toggle distraction-free reading"
            className="p-2 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-[#1B3B2B] dark:text-slate-200"
          >
            {focusMode ? (
              <Minimize2 className="w-3.5 h-3.5 text-[#2B5B43]" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Progress Bar Strip */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-[200px]">
          <span className="text-xs font-semibold text-[#5C7463] dark:text-slate-300 shrink-0">
            Progress:{' '}
            {isPremium
              ? `${progress.progressPercent || 25}%`
              : `${Math.min(25, progress.progressPercent || 20)}% (Preview Limit)`}
          </span>
          <div className="flex-1 max-w-xs h-2 bg-[#F5F3EE] dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2B5B43] rounded-full transition-all duration-300"
              style={{
                width: `${
                  isPremium
                    ? progress.progressPercent || 25
                    : Math.min(25, progress.progressPercent || 20)
                }%`,
              }}
            />
          </div>
          {isPremium && progress.status === 'Completed' && (
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#2B5B43] dark:text-[#8BA88E]">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completed
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <span className="text-[#5C7463] hidden sm:inline">
            {isPremium
              ? activeBook.digitalAccess?.licenseNote
              : 'Free Plan: Chapter 1 Sample Preview Only'}
          </span>
          {isPremium && progress.status !== 'Completed' && (
            <button
              onClick={handleMarkCompleted}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-[#DCE6DD] text-[#1B3B2B] hover:opacity-90"
            >
              ✓ Mark Completed
            </button>
          )}
        </div>
      </div>

      {/* Main Reader Grid: TOC + Reading Canvas + Notes Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Table of Contents & Bookmarks Sidebar */}
        {tocOpen && (
          <div className="lg:col-span-3 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-4 space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C7463] dark:text-slate-400 mb-2.5">
                Table of Contents
              </h3>
              <div className="space-y-1">
                {chapters.map((ch, idx) => {
                  const isActive = idx === currentChapterIndex;
                  const chLocked = !isPremium && idx > 0;
                  return (
                    <button
                      key={ch.number}
                      onClick={() => handleSelectChapter(idx)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors flex items-start justify-between gap-2 ${
                        isActive
                          ? 'bg-[#EAE4D7] text-[#1B3B2B] dark:bg-[#1B3B2B] dark:text-[#F5F3EE] font-bold'
                          : 'text-[#1B3B2B] dark:text-slate-300 hover:bg-[#F5F3EE] dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="line-clamp-2 flex items-center gap-1.5">
                        {chLocked && (
                          <Lock className="w-3.5 h-3.5 text-[#B87D4B] shrink-0" />
                        )}
                        <span>
                          {ch.number}. {ch.title}
                        </span>
                      </span>
                      <span className="text-[10px] text-[#5C7463] shrink-0 mt-0.5">
                        {chLocked ? 'Plus' : ch.readTime}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Saved Bookmarks (Premium Only) */}
            <div className="pt-4 border-t border-[#DDD6C7] dark:border-[#223E31]">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C7463] dark:text-slate-400">
                  Saved Bookmarks
                </h3>
                {!isPremium && (
                  <span className="px-2 py-0.5 rounded-full bg-[#B87D4B] text-white text-[9px] font-extrabold uppercase">
                    Premium Only
                  </span>
                )}
              </div>

              {!isPremium ? (
                <div className="p-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#B87D4B]/40 space-y-2">
                  <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8]">
                    <strong>Core StudyMate Bookmarks</strong> are available exclusively in <strong>LibConnect Plus (Premium Mode)</strong>.
                  </p>
                  <button
                    onClick={() => updateSubscription('plus')}
                    className="w-full py-1.5 rounded-lg bg-[#B87D4B] hover:bg-[#C68B59] text-white text-[11px] font-bold"
                  >
                    Unlock Bookmarks (Plus)
                  </button>
                </div>
              ) : !progress.bookmarks || progress.bookmarks.length === 0 ? (
                <p className="text-xs text-[#5C7463]">
                  Bookmark any chapter while reading to save quick references.
                </p>
              ) : (
                <div className="space-y-2">
                  {progress.bookmarks.map((bm) => (
                    <button
                      key={bm.id}
                      onClick={() => handleSelectChapter(bm.chapterIndex)}
                      className="w-full text-left p-2.5 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15]/70 border border-[#DDD6C7] dark:border-[#223E31] hover:border-[#2B5B43]"
                    >
                      <p className="text-xs font-bold text-[#2B5B43] dark:text-[#8BA88E]">
                        {bm.chapterTitle}
                      </p>
                      <p className="text-[11px] text-[#5C7463] dark:text-slate-300 line-clamp-2 mt-0.5">
                        "{bm.snippet}"
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Center Reading Surface */}
        <div
          className={`${
            tocOpen && notesPanelOpen
              ? 'lg:col-span-6'
              : tocOpen || notesPanelOpen
              ? 'lg:col-span-9'
              : 'lg:col-span-12'
          } border rounded-2xl p-6 sm:p-10 shadow-2xs transition-colors ${surfaceThemeClasses}`}
        >
          {isLocked ? (
            <div className="py-10 px-4 text-center max-w-lg mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F4E6D8] dark:bg-[#1B3B2B] text-[#B87D4B] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#B87D4B] text-white">
                Full-Book Online Reading Locked • Premium Mode Required
              </span>
              <h2 className="text-xl font-bold">
                Upgrade to Read Chapter {currentChapter.number} &amp; the Full Book Online
              </h2>
              <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
                Free users can preview <strong>Chapter 1</strong> online or borrow the physical book from the library shelf, but cannot read the whole book online. Upgrade to <strong>LibConnect Plus (Premium Mode)</strong> to unlock all {chapters.length} chapters online plus <strong>Core StudyMate Notes, Bookmarks &amp; Chapter Checkups</strong>.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => updateSubscription('plus')}
                  className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-[#B87D4B] hover:bg-[#C68B59] text-white shadow-xs flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Unlock Full Book with LibConnect Plus
                </button>
                <button
                  onClick={() => handleSelectChapter(0)}
                  className="px-4 py-2.5 rounded-full text-xs font-semibold bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-[#1B3B2B] dark:text-slate-200"
                >
                  Back to Chapter 1 Preview
                </button>
              </div>
            </div>
          ) : (
            <article className="max-w-2xl mx-auto">
              {/* Chapter Header */}
              <div className="pb-6 mb-6 border-b border-current/10">
                <div className="flex items-center justify-between text-xs opacity-75 mb-2">
                  <span className="font-bold uppercase tracking-wider text-[#2B5B43] dark:text-[#8BA88E]">
                    Chapter {currentChapter.number} of {chapters.length}{' '}
                    {!isPremium && '• Free Sample Preview'}
                  </span>
                  <span>Estimated read: {currentChapter.readTime}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold leading-snug">
                  {currentChapter.title}
                </h2>
                <p className="text-xs opacity-70 mt-1">
                  {activeBook.title} • {activeBook.author}
                </p>
              </div>

              {/* Chapter Body */}
              <div
                style={{ fontSize: `${fontSize}px` }}
                className={`space-y-5 ${lineHeightClass} ${
                  fontFamily === 'serif' ? 'font-serif' : 'font-sans'
                }`}
              >
                {displayedParagraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>

              {/* End of Free Preview Cutoff Gate inside Chapter 1 */}
              {!isPremium && (
                <div className="mt-8 p-6 rounded-2xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#B87D4B]/50 text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B87D4B] text-white text-[10px] font-extrabold uppercase tracking-wider">
                    <Lock className="w-3 h-3" />
                    <span>End of Free Sample Preview</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#1B3B2B] dark:text-white">
                    Want to read the rest of "{activeBook.title}" online?
                  </h3>
                  <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] max-w-md mx-auto leading-relaxed">
                    Free users cannot read the entire book online. Upgrade to <strong>LibConnect Plus (Premium Mode)</strong> for 100% full-book online access, or borrow a physical copy from {activeBook.location.rack}.
                  </p>
                  <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => updateSubscription('plus')}
                      className="px-5 py-2.5 rounded-full bg-[#2B5B43] hover:bg-[#1B3B2B] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#B87D4B]" />
                      <span>Unlock Full Book Online (Plus)</span>
                    </button>
                    <Link
                      to={`${base}/book/${activeBook.id}`}
                      className="px-4 py-2.5 rounded-full bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] text-xs font-semibold text-[#1B3B2B] dark:text-white"
                    >
                      Borrow Physical Copy Instead
                    </Link>
                  </div>
                </div>
              )}

              {/* Chapter Navigation Footer */}
              <div className="mt-10 pt-6 border-t border-current/10 flex items-center justify-between gap-4">
                <button
                  onClick={() => handleSelectChapter(currentChapterIndex - 1)}
                  disabled={currentChapterIndex === 0}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-[#DDD6C7] dark:border-[#223E31] bg-[#F5F3EE] dark:bg-[#0D1B15] text-[#1B3B2B] dark:text-slate-200 disabled:opacity-40 flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous Chapter
                </button>

                <span className="text-xs opacity-70">
                  Chapter {currentChapterIndex + 1} / {chapters.length}
                </span>

                {currentChapterIndex < chapters.length - 1 ? (
                  <button
                    onClick={() => handleSelectChapter(currentChapterIndex + 1)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white flex items-center gap-1.5"
                  >
                    {!isPremium && <Lock className="w-3.5 h-3.5 text-[#B87D4B]" />}
                    <span>Next Chapter</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : isPremium ? (
                  <button
                    onClick={handleMarkCompleted}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Complete Book
                  </button>
                ) : null}
              </div>
            </article>
          )}
        </div>

        {/* Contextual StudyMate Notes Drawer (Premium Only) */}
        {notesPanelOpen && (
          <div className="lg:col-span-3 bg-[#FAF8F4] dark:bg-[#14261E] border border-[#DDD6C7] dark:border-[#223E31] rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C7463] dark:text-slate-400">
                StudyMate Chapter Notes
              </h3>
              {!isPremium && (
                <span className="px-2 py-0.5 rounded-full bg-[#B87D4B] text-white text-[9px] font-extrabold uppercase">
                  Premium Only
                </span>
              )}
            </div>

            {!isPremium ? (
              <div className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#B87D4B]/40 text-center space-y-3">
                <Lock className="w-6 h-6 text-[#B87D4B] mx-auto" />
                <p className="text-xs font-bold text-[#1B3B2B] dark:text-white">
                  Core StudyMate Notes, Bookmarks &amp; Chapter Checkups
                </p>
                <p className="text-xs text-[#5C7463] dark:text-[#A3B8A8] leading-relaxed">
                  Taking and viewing StudyMate chapter notes while reading is an exclusive <strong>LibConnect Plus (Premium Mode)</strong> feature.
                </p>
                <button
                  onClick={() => updateSubscription('plus')}
                  className="w-full py-2 rounded-full bg-[#B87D4B] hover:bg-[#C68B59] text-white text-xs font-bold"
                >
                  Unlock with LibConnect Plus
                </button>
              </div>
            ) : (
              <>
                <form onSubmit={handleAddChapterNote} className="space-y-2">
                  <input
                    type="text"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="Note title..."
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-xs text-[#1B3B2B] dark:text-slate-100"
                    required
                  />
                  <textarea
                    rows={3}
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder={`Take notes on Ch ${currentChapter.number}...`}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15] border border-[#DDD6C7] dark:border-[#223E31] text-xs text-[#1B3B2B] dark:text-slate-100"
                    required
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl text-xs font-semibold bg-[#2B5B43] hover:bg-[#1B3B2B] text-white flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Save Chapter Note
                  </button>
                </form>

                <div className="space-y-2 max-h-96 overflow-y-auto pt-2 border-t border-[#DDD6C7] dark:border-[#223E31]">
                  {bookNotes.map((n) => (
                    <div
                      key={n.id}
                      className="p-3 rounded-xl bg-[#F5F3EE] dark:bg-[#0D1B15]/70 border border-[#DDD6C7] dark:border-[#223E31]"
                    >
                      <span className="text-[10px] font-bold text-[#2B5B43] dark:text-[#8BA88E]">
                        {n.chapterTitle}
                      </span>
                      <p className="text-xs font-bold text-[#1B3B2B] dark:text-slate-100 mt-0.5">
                        {n.title}
                      </p>
                      <p className="text-xs text-[#5C7463] dark:text-slate-300 mt-1">
                        {n.content}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
