import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Layers,
  StickyNote,
  HelpCircle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Edit3,
  Sparkles,
  Lock,
  Compass,
} from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

import useBasePath from '../../hooks/useBasePath';

export default function StudyMatePage() {
  const base = useBasePath();

  const {
    books,
    notes,
    flashcards,
    quizzes,
    readingProgress,
    subscription,
    addNote,
    updateNote,
    deleteNote,
    updateFlashcardStatus,
    addFlashcard,
    submitQuizAttempt,
    updateSubscription,
  } = useLibrary();

  const navigate = useNavigate();

  // Declare these only after books is available
  const defaultBookId = books[0]?.id || '';

  const roadmapLink = (titleFragment) => {
    const match = books.find((b) =>
      String(b.title || '')
        .toLowerCase()
        .includes(titleFragment.toLowerCase())
    );

    return match
      ? `${base}/book/${match.id}`
      : `${base}/explore`;
  };


  const [activeTab, setActiveTab] = useState('flashcards'); // 'flashcards' | 'quizzes' | 'notes' | 'roadmaps'
  const [selectedBookFilter, setSelectedBookFilter] = useState('All');

  // --- FLASHCARDS STATE ---
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [newCardBookId, setNewCardBookId] = useState('');
  const [newCardChapter, setNewCardChapter] = useState('');
  const [newCardFront, setNewCardFront] = useState('');
  const [newCardBack, setNewCardBack] = useState('');

  const filteredFlashcards = useMemo(() => {
    if (selectedBookFilter === 'All') return flashcards;
    return flashcards.filter((fc) => fc.bookId === selectedBookFilter);
  }, [flashcards, selectedBookFilter]);

  const safeCardIndex =
    filteredFlashcards.length > 0
      ? Math.min(currentCardIndex, filteredFlashcards.length - 1)
      : 0;
  const activeCard = filteredFlashcards[safeCardIndex];
  const activeCardBook = books.find((b) => b.id === activeCard?.bookId);

  const understoodCount = flashcards.filter((c) => c.status === 'understood').length;
  const revisionCount = flashcards.filter((c) => c.status === 'needs_revision').length;

  const handleNextCard = () => {
    setIsFlipped(false);
    setCurrentCardIndex((prev) =>
      filteredFlashcards.length > 0 ? (prev + 1) % filteredFlashcards.length : 0
    );
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCurrentCardIndex((prev) =>
      filteredFlashcards.length > 0
        ? (prev - 1 + filteredFlashcards.length) % filteredFlashcards.length
        : 0
    );
  };

  const handleCreateFlashcard = (e) => {
    e.preventDefault();
    if (!newCardFront.trim() || !newCardBack.trim()) return;
    addFlashcard({
      bookId: newCardBookId || defaultBookId,
      chapter: newCardChapter.trim() || 'Custom Study Card',
      front: newCardFront.trim(),
      back: newCardBack.trim(),
    });
    setNewCardFront('');
    setNewCardBack('');
    setNewCardChapter('');
    setShowAddCardModal(false);
  };

  // --- QUIZZES STATE ---
  const [selectedQuizId, setSelectedQuizId] = useState(quizzes[0]?.id || 'qz-1');
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const activeQuiz = quizzes.find((q) => q.id === selectedQuizId) || quizzes[0];
  const activeQuizBook = books.find((b) => b.id === activeQuiz?.bookId);

  const handleSelectOption = (questionId, optionIndex) => {
    if (quizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleQuizSubmit = (e) => {
    e.preventDefault();
    if (!activeQuiz) return;
    let correct = 0;
    activeQuiz.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct += 1;
      }
    });
    const scorePercent = Math.round((correct / activeQuiz.questions.length) * 100);
    setQuizSubmitted(true);
    submitQuizAttempt(activeQuiz.id, scorePercent);
  };

  const handleRetryQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  // --- NOTES STATE ---
  const [noteBookId, setNoteBookId] = useState('');
  const [noteChapter, setNoteChapter] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteTags, setNoteTags] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);

  const filteredNotes = useMemo(() => {
    if (selectedBookFilter === 'All') return notes;
    return notes.filter((n) => n.bookId === selectedBookFilter);
  }, [notes, selectedBookFilter]);

  const allBookmarks = useMemo(() => {
    const list = [];
    Object.values(readingProgress).forEach((prog) => {
      const book = books.find((b) => b.id === prog.bookId);
      (prog.bookmarks || []).forEach((bm) => {
        list.push({ ...bm, bookId: prog.bookId, bookTitle: book?.title });
      });
    });
    return list;
  }, [readingProgress, books]);

  const handleSaveNoteForm = (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;

    if (editingNoteId) {
      updateNote(editingNoteId, {
        bookId: noteBookId || defaultBookId,
        chapterTitle: noteChapter.trim() || 'General Study Note',
        title: noteTitle.trim(),
        content: noteContent.trim(),
        tags: noteTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setEditingNoteId(null);
    } else {
      addNote({
        bookId: noteBookId || defaultBookId,
        chapterTitle: noteChapter.trim() || 'General Study Note',
        title: noteTitle.trim(),
        content: noteContent.trim(),
        tags: noteTags,
      });
    }

    setNoteTitle('');
    setNoteContent('');
    setNoteChapter('');
    setNoteTags('');
  };

  const handleStartEditNote = (note) => {
    setEditingNoteId(note.id);
    setNoteBookId(note.bookId);
    setNoteChapter(note.chapterTitle);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setNoteTags((note.tags || []).join(', '));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-200">
                LibConnect StudyMate
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Your Study Packs • Saved to your LibConnect account
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
              Turn Reading into Active Learning
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Review interactive flashcards, test your comprehension with chapter quizzes, and organize personal book notes.
            </p>
          </div>

          {/* Book Filter Selector */}
          <div className="flex items-center gap-2 self-start md:self-center">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Filter by Book:
            </label>
            <select
              value={selectedBookFilter}
              onChange={(e) => {
                setSelectedBookFilter(e.target.value);
                setCurrentCardIndex(0);
                setIsFlipped(false);
              }}
              className="px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="All">All Catalogue Books</option>
              {books.slice(0, 12).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('flashcards')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'flashcards'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <Layers className="w-4 h-4" />
            Flashcards ({flashcards.length})
          </button>

          <button
            onClick={() => setActiveTab('quizzes')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'quizzes'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {subscription.plan !== 'plus' ? (
              <Lock className="w-3.5 h-3.5 text-[#B87D4B]" />
            ) : (
              <HelpCircle className="w-4 h-4" />
            )}
            <span>Chapter Checkups &amp; Quizzes ({quizzes.length})</span>
            {subscription.plan !== 'plus' && (
              <span className="px-1.5 py-0.2 rounded bg-[#B87D4B] text-white text-[9px] font-extrabold uppercase">
                Plus
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('notes')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'notes'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {subscription.plan !== 'plus' ? (
              <Lock className="w-3.5 h-3.5 text-[#B87D4B]" />
            ) : (
              <StickyNote className="w-4 h-4" />
            )}
            <span>Personal Notes &amp; Bookmarks ({notes.length})</span>
            {subscription.plan !== 'plus' && (
              <span className="px-1.5 py-0.2 rounded bg-[#B87D4B] text-white text-[9px] font-extrabold uppercase">
                Plus
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('roadmaps')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors ${
              activeTab === 'roadmaps'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-[#F5F3EE] dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            Learning Roadmaps
          </button>
        </div>
      </div>

      {/* TAB 1: FLASHCARDS */}
      {activeTab === 'flashcards' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 8 Cols: Interactive Flip Card */}
          <div className="lg:col-span-8 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {activeCardBook?.title || 'Sample Flashcard Deck'}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeCard?.chapter} • Card {safeCardIndex + 1} of{' '}
                  {filteredFlashcards.length}
                </p>
              </div>
              <button
                onClick={() => setShowAddCardModal(true)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-slate-700 dark:text-slate-200 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Flashcard
              </button>
            </div>

            {activeCard ? (
              <div>
                {/* Flip Card Surface */}
                <div
                  onClick={() => setIsFlipped((f) => !f)}
                  className="cursor-pointer min-h-[260px] rounded-2xl p-6 sm:p-8 border-2 border-indigo-100 dark:border-slate-700 bg-gradient-to-br from-[#F5F3EE] via-white to-indigo-50/40 dark:from-slate-800/90 dark:via-slate-800 dark:to-indigo-950/30 flex flex-col justify-between transition-all hover:border-indigo-300 dark:hover:border-indigo-600 select-none"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] ${
                        isFlipped
                          ? 'bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-pastel-lavender text-violet-900 dark:bg-violet-950 dark:text-violet-200'
                      }`}
                    >
                      {isFlipped ? 'Answer / Explanation' : 'Question Prompt'}
                    </span>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                        activeCard.status === 'understood'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : activeCard.status === 'needs_revision'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {activeCard.status === 'understood'
                        ? '✓ Understood'
                        : activeCard.status === 'needs_revision'
                        ? 'Needs Revision'
                        : 'Unseen'}
                    </span>
                  </div>

                  <div className="my-auto py-6 text-center px-2">
                    <p className="text-base sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed">
                      {isFlipped ? activeCard.back : activeCard.front}
                    </p>
                  </div>

                  <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Click card to flip ({isFlipped ? 'Showing Answer' : 'Showing Question'})</span>
                  </div>
                </div>

                {/* Controls: Prev / Mastery Status / Next */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={handlePrevCard}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#F5F3EE] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        updateFlashcardStatus(activeCard.id, 'needs_revision')
                      }
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                        activeCard.status === 'needs_revision'
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-pastel-peach/60 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                      }`}
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      Needs Revision
                    </button>

                    <button
                      onClick={() => updateFlashcardStatus(activeCard.id, 'understood')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                        activeCard.status === 'understood'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-pastel-mint/70 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Understood
                    </button>
                  </div>

                  <button
                    onClick={handleNextCard}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 py-8 text-center">
                No flashcards found for this book filter.
              </p>
            )}
          </div>

          {/* Right 4 Cols: Deck Mastery Summary */}
          <div className="lg:col-span-4 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Flashcard Mastery Progress
            </h3>
            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-xl bg-pastel-mint/60 dark:bg-emerald-950/50">
                <p className="text-xl font-bold text-emerald-800 dark:text-emerald-300">
                  {understoodCount}
                </p>
                <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  Understood
                </p>
              </div>
              <div className="p-3 rounded-xl bg-pastel-peach/60 dark:bg-amber-950/50">
                <p className="text-xl font-bold text-amber-900 dark:text-amber-300">
                  {revisionCount}
                </p>
                <p className="text-[11px] font-medium text-amber-800 dark:text-amber-400">
                  Needs Revision
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800">
                <p className="text-xl font-bold text-slate-800 dark:text-slate-200">
                  {flashcards.length - understoodCount - revisionCount}
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Unseen
                </p>
              </div>
            </div>

            <div className="pt-2 space-y-2 max-h-64 overflow-y-auto">
              {filteredFlashcards.map((card, idx) => (
                <button
                  key={card.id}
                  onClick={() => {
                    setCurrentCardIndex(idx);
                    setIsFlipped(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition-colors flex items-center justify-between gap-2 ${
                    idx === safeCardIndex
                      ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/40'
                      : 'border-slate-200/70 dark:border-slate-700/70 bg-[#F5F3EE] dark:bg-slate-800/50'
                  }`}
                >
                  <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                    {idx + 1}. {card.front}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      card.status === 'understood'
                        ? 'bg-emerald-500'
                        : card.status === 'needs_revision'
                        ? 'bg-amber-500'
                        : 'bg-slate-300 dark:bg-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CHAPTER QUIZZES */}
      {activeTab === 'quizzes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Quiz Selector Sidebar (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            {quizzes.map((qz) => {
              const qBook = books.find((b) => b.id === qz.bookId);
              const isSelected = qz.id === activeQuiz?.id;
              return (
                <button
                  key={qz.id}
                  onClick={() => {
                    setSelectedQuizId(qz.id);
                    setSelectedAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-[#FAF8F4] dark:bg-[#14261E] ring-1 ring-indigo-600 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-[#FAF8F4]/80 dark:bg-[#14261E]/70 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {qBook?.category || 'Study Pack'}
                    </span>
                    {qz.isPlusOnly && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" /> Plus
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {qz.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {qBook?.title} • {qz.questions.length} Questions
                  </p>
                  {qz.lastScore !== null && (
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                      Best Score: {qz.lastScore}% ({qz.attempts} attempt{qz.attempts > 1 ? 's' : ''})
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Quiz Canvas (8 cols) */}
          <div className="lg:col-span-8 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-2xs">
            {subscription.plan !== 'plus' ? (
              <div className="py-10 text-center max-w-md mx-auto space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#F4E6D8] dark:bg-[#1B3B2B] text-[#B87D4B] flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#B87D4B] text-white text-[10px] font-extrabold uppercase tracking-wider">
                  Premium Mode Required • LibConnect Plus
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Core StudyMate Notes, Bookmarks &amp; Chapter Checkups
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Chapter Checkups &amp; Quizzes are available exclusively in <strong>LibConnect Plus (Premium Mode)</strong>. Upgrade in one click below to unlock all interactive chapter checkups, rationales, notes, and bookmarks.
                </p>
                <button
                  onClick={() => updateSubscription('plus')}
                  className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#B87D4B] hover:bg-[#C68B59] text-white inline-flex items-center gap-1.5"
                >
                  Unlock LibConnect Plus (Demo Switch)
                </button>
              </div>
            ) : (
              <div>
                <div className="pb-4 mb-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {activeQuiz?.chapter}
                    </span>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {activeQuiz?.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Book: {activeQuizBook?.title}
                    </p>
                  </div>

                  {quizSubmitted && (
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1.5 rounded-xl text-sm font-bold bg-pastel-mint text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                        Score: {activeQuiz.lastScore}%
                      </span>
                      <button
                        onClick={handleRetryQuiz}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                      >
                        Attempt Quiz Again
                      </button>
                    </div>
                  )}
                </div>

                <form onSubmit={handleQuizSubmit} className="space-y-6">
                  {activeQuiz?.questions.map((q, qIdx) => {
                    const userChoice = selectedAnswers[q.id];
                    return (
                      <div
                        key={q.id}
                        className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700"
                      >
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {qIdx + 1}. {q.question}
                        </p>

                        <div className="mt-3 space-y-2">
                          {q.options.map((opt, oIdx) => {
                            const isSelected = userChoice === oIdx;
                            const isCorrect = q.correctIndex === oIdx;

                            let optionStyle =
                              'border-slate-200 dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-900/70 text-slate-700 dark:text-slate-200';
                            if (quizSubmitted) {
                              if (isCorrect) {
                                optionStyle =
                                  'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-semibold';
                              } else if (isSelected && !isCorrect) {
                                optionStyle =
                                  'border-rose-400 bg-rose-50/80 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200';
                              }
                            } else if (isSelected) {
                              optionStyle =
                                'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 font-semibold';
                            }

                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => handleSelectOption(q.id, oIdx)}
                                className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-center justify-between gap-2 ${optionStyle}`}
                              >
                                <span>{opt}</span>
                                {quizSubmitted && isCorrect && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {quizSubmitted && (
                          <div className="mt-3 p-3 rounded-xl bg-pastel-blue/50 dark:bg-sky-950/40 border border-blue-200/70 dark:border-sky-800/60 text-xs text-slate-700 dark:text-slate-300">
                            <strong>Explanation:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {!quizSubmitted && (
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
                    >
                      Submit Quiz & Check Explanations
                    </button>
                  )}
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PERSONAL NOTES & BOOKMARKS (PREMIUM MODE ONLY) */}
      {activeTab === 'notes' &&
        (subscription.plan !== 'plus' ? (
          <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-8 text-center">
            <div className="max-w-lg mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#F4E6D8] dark:bg-[#1B3B2B] text-[#B87D4B] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <span className="px-3 py-1 rounded-full bg-[#B87D4B] text-white text-[10px] font-extrabold uppercase tracking-wider">
                Premium Mode Required • LibConnect Plus
              </span>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Core StudyMate Notes, Bookmarks &amp; Chapter Checkups
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Creating personal study notes, organizing chapter takeaways, and syncing Flex Reader bookmarks are available exclusively in <strong>LibConnect Plus (Premium Mode)</strong>.
              </p>
              <button
                onClick={() => updateSubscription('plus')}
                className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-[#B87D4B] hover:bg-[#C68B59] text-white shadow-xs inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Unlock Notes &amp; Bookmarks with LibConnect Plus
              </button>
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Create / Edit Note Form (5 Cols) */}
          <div className="lg:col-span-5 bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">
              {editingNoteId ? 'Edit Study Note' : 'Create New Study Note'}
            </h3>
            <form onSubmit={handleSaveNoteForm} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Associated Book
                </label>
                <select
                  value={noteBookId || defaultBookId}
                  onChange={(e) => setNoteBookId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                >
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Chapter / Section Reference
                </label>
                <input
                  type="text"
                  value={noteChapter}
                  onChange={(e) => setNoteChapter(e.target.value)}
                  placeholder="e.g., Chapter 2: B-Tree Variants"
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Note Title *
                </label>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Enter a clear title for your note..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Study Notes & Key Takeaways *
                </label>
                <textarea
                  rows={4}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Summarize formulas, arguments, or exam pointers..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={noteTags}
                  onChange={(e) => setNoteTags(e.target.value)}
                  placeholder="Midterm, Core Concept, Review"
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  {editingNoteId ? 'Update Note' : 'Save Note'}
                </button>
                {editingNoteId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(null);
                      setNoteTitle('');
                      setNoteContent('');
                    }}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Saved Notes & Reader Bookmarks List (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
                Saved Study Notes ({filteredNotes.length})
              </h3>
              <div className="space-y-3">
                {filteredNotes.map((n) => {
                  const nBook = books.find((b) => b.id === n.bookId);
                  return (
                    <div
                      key={n.id}
                      className="p-4 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`${base}/book/${n.bookId}`}
                            className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            {nBook?.title} • {n.chapterTitle}
                          </Link>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                            {n.title}
                          </h4>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleStartEditNote(n)}
                            title="Edit note"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-[#FAF8F4] dark:hover:bg-slate-700"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteNote(n.id)}
                            title="Delete note"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-[#FAF8F4] dark:hover:bg-slate-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                        {n.content}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1">
                          {(n.tags || []).map((tg, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded text-[10px] font-medium bg-[#FAF8F4] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                            >
                              #{tg}
                            </span>
                          ))}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          Updated {n.updatedAt}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reader Bookmarks */}
            <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-amber-500" />
                Synced Flex Reader Bookmarks ({allBookmarks.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {allBookmarks.map((bm) => (
                  <div
                    key={bm.id}
                    onClick={() => navigate(`${base}/reader/${bm.bookId}`)}
                    className="p-3.5 rounded-xl bg-[#F5F3EE] dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 hover:border-indigo-400 cursor-pointer"
                  >
                    <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 truncate">
                      {bm.bookTitle}
                    </p>
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                      {bm.chapterTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      "{bm.snippet}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        ))}

      {/* TAB 4: CURATED LEARNING ROADMAPS (PLUS FEATURE) */}
      {activeTab === 'roadmaps' && (
        <div className="bg-[#FAF8F4] dark:bg-[#14261E] border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6">
          {subscription.plan !== 'plus' ? (
            <div className="py-8 text-center max-w-lg mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-pastel-lavender dark:bg-violet-950 text-violet-700 dark:text-violet-300 flex items-center justify-center mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Guided Multi-Book Learning Roadmaps (LibConnect Plus)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Follow structured reading sequences across beginner, intermediate, and advanced library texts. Switch your demo subscription to Plus below to preview.
              </p>
              <button
                onClick={() => updateSubscription('plus')}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                Unlock LibConnect Plus (Instant Demo Switch)
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  LibConnect Plus Active
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  Curated Multi-Book Learning Roadmaps
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl bg-[#F5F3EE] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    Track 1 • Distributed Systems & Storage Engineering
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    From Core Algorithms to Distributed Database Internals
                  </h4>
                  <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    <li className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                      <span>Step 1: Distributed Systems: Principles & Paradigms</span>
                      <Link to={roadmapLink('Distributed Systems')} className="text-indigo-600 font-semibold">
                        Open →
                      </Link>
                    </li>
                    <li className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                      <span>Step 2: Database Internals (B-Trees & LSM-Trees)</span>
                      <Link to={roadmapLink('Database Internals')} className="text-indigo-600 font-semibold">
                        Open →
                      </Link>
                    </li>
                    <li className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                      <span>Step 3: Designing Data-Intensive Applications</span>
                      <Link to={roadmapLink('Designing Data-Intensive')} className="text-indigo-600 font-semibold">
                        Open →
                      </Link>
                    </li>
                  </ol>
                </div>

                <div className="p-5 rounded-2xl bg-[#F5F3EE] dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
                  <span className="text-xs font-bold text-violet-600 dark:text-violet-400">
                    Track 2 • Machine Learning & Mathematical Foundations
                  </span>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Linear Algebra to Modern Deep Architectures
                  </h4>
                  <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    <li className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                      <span>Step 1: Linear Algebra and Learning from Data (Strang)</span>
                      <Link to={roadmapLink('Linear Algebra')} className="text-indigo-600 font-semibold">
                        Open →
                      </Link>
                    </li>
                    <li className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                      <span>Step 2: Hands-On Machine Learning Systems</span>
                      <Link to={roadmapLink('Hands-On Machine Learning')} className="text-indigo-600 font-semibold">
                        Open →
                      </Link>
                    </li>
                    <li className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 flex items-center justify-between">
                      <span>Step 3: Deep Learning Foundations (Goodfellow)</span>
                      <Link to={roadmapLink('Deep Learning')} className="text-indigo-600 font-semibold">
                        Open →
                      </Link>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal: Create Flashcard */}
      {showAddCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-[#FAF8F4] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Add Custom Study Flashcard
            </h3>
            <form onSubmit={handleCreateFlashcard} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Book
                </label>
                <select
                  value={newCardBookId || defaultBookId}
                  onChange={(e) => setNewCardBookId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                >
                  {books.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Chapter / Topic
                </label>
                <input
                  type="text"
                  value={newCardChapter}
                  onChange={(e) => setNewCardChapter(e.target.value)}
                  placeholder="e.g., Chapter 4: Consensus"
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Question Prompt (Front) *
                </label>
                <textarea
                  rows={2}
                  value={newCardFront}
                  onChange={(e) => setNewCardFront(e.target.value)}
                  placeholder="Enter the question..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Answer / Explanation (Back) *
                </label>
                <textarea
                  rows={3}
                  value={newCardBack}
                  onChange={(e) => setNewCardBack(e.target.value)}
                  placeholder="Enter the answer..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F3EE] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100"
                  required
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddCardModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
                >
                  Save Flashcard
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
