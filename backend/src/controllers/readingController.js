import crypto from 'node:crypto';
import { Book } from '../models/Book.js';
import { ReadingProgress } from '../models/ReadingProgress.js';
import { StudyNote } from '../models/StudyNote.js';
import { Flashcard } from '../models/Flashcard.js';
import { Quiz } from '../models/Quiz.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyAllReadingProgress = asyncHandler(async (req, res) => {
  const items = await ReadingProgress.find({ userId: req.user._id });
  res.json({ success: true, items });
});

export const getReadingProgressForBook = asyncHandler(async (req, res) => {
  const progress = await ReadingProgress.findOne({
    userId: req.user._id,
    bookId: req.params.bookId,
  });
  res.json({ success: true, progress });
});

export const upsertReadingProgress = asyncHandler(async (req, res) => {
  const { bookId, currentChapterIndex, progressPercent, lastLocation, status, fontSize, toggleBookmark } =
    req.body;

  const book = await Book.findById(bookId);
  if (!book || book.status !== 'active') {
    throw new ApiError(404, 'Book not found');
  }

  let progress = await ReadingProgress.findOne({ userId: req.user._id, bookId });
  if (!progress) {
    progress = new ReadingProgress({
      userId: req.user._id,
      bookId,
      currentChapterIndex: 0,
      progressPercent: 0,
      status: 'Reading',
      fontSize: 18,
      bookmarks: [],
    });
  }

  const isFullAccess =
    req.user.subscriptionPlan === 'plus' || req.user.role === 'librarian';

  if (currentChapterIndex !== undefined) {
    progress.currentChapterIndex = isFullAccess ? currentChapterIndex : 0;
  }
  if (progressPercent !== undefined) {
    progress.progressPercent = isFullAccess
      ? progressPercent
      : Math.min(25, progressPercent);
  }
  if (lastLocation !== undefined) progress.lastLocation = lastLocation;
  if (status !== undefined) {
    progress.status = !isFullAccess && status === 'Completed' ? 'Reading' : status;
  }
  if (fontSize !== undefined) progress.fontSize = fontSize;

  if (toggleBookmark) {
    const idx = progress.bookmarks.findIndex(
      (bm) => bm.chapterIndex === toggleBookmark.chapterIndex
    );
    if (idx >= 0) {
      progress.bookmarks.splice(idx, 1);
    } else {
      progress.bookmarks.push({
        chapterIndex: toggleBookmark.chapterIndex,
        chapterTitle: toggleBookmark.chapterTitle,
        snippet: toggleBookmark.snippet || `Bookmarked ${toggleBookmark.chapterTitle}`,
      });
    }
  }

  progress.lastReadAt = new Date();
  await progress.save();

  res.json({ success: true, progress });
});

export const requestDigitalBookAccess = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.bookId);
  if (!book || book.status !== 'active') {
    throw new ApiError(404, 'Book not found');
  }

  if (!book.digitalAccess?.hasDigital) {
    throw new ApiError(403, 'This title does not have an authorized digital edition');
  }

  if (book.digitalAccess.facultyOnly && !['faculty', 'librarian'].includes(req.user.role)) {
    throw new ApiError(403, 'This digital resource is restricted to Faculty members');
  }

  const isFullAccess =
    req.user.subscriptionPlan === 'plus' || req.user.role === 'librarian';

  const allChapters =
    book.chapters && book.chapters.length > 0
      ? book.chapters
      : [
          {
            number: 1,
            title: 'Chapter 1: Foundations & Overview',
            readTime: '15 min',
            content: [
              book.description || 'Authorized campus digital reading edition.',
              'Provided through LibConnect Flex protected digital access.',
            ],
          },
        ];

  const accessibleChapters = allChapters.map((ch, idx) => {
    const unlocked = isFullAccess || idx === 0;
    return {
      number: ch.number,
      title: ch.title,
      readTime: ch.readTime,
      unlocked,
      content: unlocked ? ch.content : [],
    };
  });

  const accessSessionToken = crypto.randomBytes(16).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  res.json({
    success: true,
    bookId: book._id.toString(),
    accessSessionToken,
    expiresAt: expiresAt.toISOString(),
    isFullAccess,
    accessPolicy: book.digitalAccess.accessType,
    chapters: accessibleChapters,
  });
});

// StudyMate Notes
export const listMyNotes = asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.bookId) filter.bookId = req.query.bookId;
  const items = await StudyNote.find(filter).sort({ isPinned: -1, updatedAt: -1 });
  res.json({ success: true, items });
});

export const createNote = asyncHandler(async (req, res) => {
  const tags = Array.isArray(req.body.tags)
    ? req.body.tags
    : typeof req.body.tags === 'string'
    ? req.body.tags.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  const note = await StudyNote.create({
    userId: req.user._id,
    bookId: req.body.bookId,
    chapterTitle: req.body.chapterTitle || 'General Study Note',
    title: req.body.title,
    content: req.body.content,
    tags,
    isPinned: Boolean(req.body.isPinned),
  });
  res.status(201).json({ success: true, note });
});

export const updateNote = asyncHandler(async (req, res) => {
  const note = await StudyNote.findOne({ _id: req.params.id, userId: req.user._id });
  if (!note) throw new ApiError(404, 'Study note not found');

  if (req.body.title !== undefined) note.title = req.body.title;
  if (req.body.content !== undefined) note.content = req.body.content;
  if (req.body.chapterTitle !== undefined) note.chapterTitle = req.body.chapterTitle;
  if (req.body.isPinned !== undefined) note.isPinned = Boolean(req.body.isPinned);
  if (req.body.tags !== undefined) {
    note.tags = Array.isArray(req.body.tags)
      ? req.body.tags
      : String(req.body.tags).split(',').map((t) => t.trim()).filter(Boolean);
  }

  await note.save();
  res.json({ success: true, note });
});

export const deleteNote = asyncHandler(async (req, res) => {
  const deleted = await StudyNote.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!deleted) throw new ApiError(404, 'Study note not found');
  res.json({ success: true, message: 'Note deleted' });
});

// StudyMate Flashcards
export const listFlashcards = asyncHandler(async (req, res) => {
  const filter = {
    $or: [{ userId: null }, { userId: req.user._id }],
  };
  if (req.query.bookId) filter.bookId = req.query.bookId;
  const items = await Flashcard.find(filter).sort({ createdAt: 1 });
  res.json({ success: true, items });
});

export const createFlashcard = asyncHandler(async (req, res) => {
  const card = await Flashcard.create({
    userId: req.user._id,
    bookId: req.body.bookId,
    chapter: req.body.chapter || 'Custom Study Card',
    front: req.body.front,
    back: req.body.back,
    difficulty: req.body.difficulty || 'Intermediate',
    status: 'unseen',
  });
  res.status(201).json({ success: true, flashcard: card });
});

export const updateFlashcardStatus = asyncHandler(async (req, res) => {
  const card = await Flashcard.findOne({
    _id: req.params.id,
    $or: [{ userId: null }, { userId: req.user._id }],
  });
  if (!card) throw new ApiError(404, 'Flashcard not found');
  card.status = req.body.status;
  await card.save();
  res.json({ success: true, flashcard: card });
});

// StudyMate Quizzes
export const listQuizzes = asyncHandler(async (req, res) => {
  const [quizzes, attempts] = await Promise.all([
    Quiz.find().sort({ createdAt: 1 }),
    QuizAttempt.find({ userId: req.user._id }).sort({ createdAt: -1 }),
  ]);

  const attemptMap = new Map();
  for (const att of attempts) {
    const qid = att.quizId.toString();
    if (!attemptMap.has(qid)) {
      attemptMap.set(qid, { lastScore: att.scorePercent, attempts: 0 });
    }
    attemptMap.get(qid).attempts += 1;
  }

  const items = quizzes.map((q) => {
    const qObj = q.toJSON();
    const stats = attemptMap.get(qObj.id) || { lastScore: null, attempts: 0 };
    return {
      ...qObj,
      lastScore: stats.lastScore,
      attempts: stats.attempts,
    };
  });

  res.json({ success: true, items });
});

export const submitQuizAttempt = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.quizId);
  if (!quiz) throw new ApiError(404, 'Quiz not found');

  if (quiz.isPlusOnly && req.user.subscriptionPlan !== 'plus' && req.user.role !== 'librarian') {
    throw new ApiError(403, 'This mastery quiz requires LibConnect Plus');
  }

  const answers = req.body.answers || {};
  let correctCount = 0;
  for (const q of quiz.questions) {
    const qid = q._id.toString();
    if (answers[qid] === q.correctIndex) {
      correctCount += 1;
    }
  }

  const totalCount = Math.max(1, quiz.questions.length);
  const scorePercent = Math.round((correctCount / totalCount) * 100);

  const attempt = await QuizAttempt.create({
    userId: req.user._id,
    quizId: quiz._id,
    scorePercent,
    correctCount,
    totalCount,
  });

  res.status(201).json({
    success: true,
    attempt,
    scorePercent,
    correctCount,
    totalCount,
  });
});
