import path from 'node:path';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { getEnv } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../models/User.js';
import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { Loan } from '../models/Loan.js';
import { Reservation } from '../models/Reservation.js';
import { BookRequest } from '../models/BookRequest.js';
import { Announcement } from '../models/Announcement.js';
import { Notification } from '../models/Notification.js';
import { ReadingList } from '../models/ReadingList.js';
import { ReadingProgress } from '../models/ReadingProgress.js';
import { StudyNote } from '../models/StudyNote.js';
import { Flashcard } from '../models/Flashcard.js';
import { Quiz } from '../models/Quiz.js';
import { QuizAttempt } from '../models/QuizAttempt.js';
import { LibrarySetting } from '../models/LibrarySetting.js';
import { AuditLog } from '../models/AuditLog.js';

async function seedDevelopmentDatabase() {
  const env = getEnv();
  if (env.NODE_ENV === 'production') {
    throw new Error('Refusing to run development seed script in NODE_ENV=production');
  }

  const seedDataPath = path.resolve(env.backendRoot, '../frontend/src/data/seedData.js');
  const seedModule = await import(pathToFileURL(seedDataPath).href);

  await connectDatabase(env.MONGODB_URI);
  console.log('Connected to MongoDB for development seeding...');

  // Reset collections in development seed
  await Promise.all([
    User.deleteMany({}),
    Book.deleteMany({}),
    BookCopy.deleteMany({}),
    Loan.deleteMany({}),
    Reservation.deleteMany({}),
    BookRequest.deleteMany({}),
    Announcement.deleteMany({}),
    Notification.deleteMany({}),
    ReadingList.deleteMany({}),
    ReadingProgress.deleteMany({}),
    StudyNote.deleteMany({}),
    Flashcard.deleteMany({}),
    Quiz.deleteMany({}),
    QuizAttempt.deleteMany({}),
    LibrarySetting.deleteMany({}),
    AuditLog.deleteMany({}),
  ]);

  await LibrarySetting.create({
    key: 'default',
    studentLoanDays: 14,
    facultyLoanDays: 28,
    studentMaxLoans: 5,
    facultyMaxLoans: 10,
    maxRenewals: 2,
    renewalExtensionDays: 7,
    reservationHoldHours: 48,
    overdueFinePerDayPaise: 500,
    fineGraceDays: 0,
    maxFinePaise: 50000,
    requireFacultyApproval: true,
  });

  // 1. Seed Users
  const userIdMap = new Map();
  for (const rawUser of seedModule.INITIAL_USERS) {
    const devPassword =
      process.env[`DEV_PASS_${rawUser.role.toUpperCase()}`] || rawUser.password;
    const passwordHash = await bcrypt.hash(devPassword, 10);
    const created = await User.create({
      name: rawUser.name,
      email: rawUser.email,
      passwordHash,
      role: rawUser.role,
      roleLabel: rawUser.roleLabel,
      memberId: rawUser.memberId,
      department: rawUser.department,
      accountStatus: 'active',
      maxBooksAllowed: rawUser.maxBooksAllowed,
      yearlyGoal: rawUser.yearlyGoal,
      completedCountBase: rawUser.completedCountBase || 0,
      subscriptionPlan: rawUser.role === 'faculty' ? 'plus' : 'free',
      avatarInitials: rawUser.avatarInitials,
      avatarColor: rawUser.avatarColor,
    });
    userIdMap.set(rawUser.id, created);
  }

  // 2. Seed Books & Physical Copies
  const bookIdMap = new Map();
  const copyIdMap = new Map();

  for (const rawBook of seedModule.INITIAL_BOOKS) {
    const book = await Book.create({
      slug: rawBook.id,
      title: rawBook.title,
      subtitle: rawBook.subtitle,
      author: rawBook.author,
      isbn: rawBook.isbn,
      publishedYear: rawBook.publishedYear,
      publisher: rawBook.publisher,
      edition: rawBook.edition,
      pages: rawBook.pages,
      category: rawBook.category,
      difficulty: rawBook.difficulty,
      subjects: rawBook.subjects || [],
      tags: rawBook.tags || [],
      relatedTopics: rawBook.relatedTopics || [],
      rating: rawBook.rating || 4.7,
      reviewCount: rawBook.reviewCount || 0,
      coverTheme: rawBook.coverTheme,
      location: rawBook.location,
      description: rawBook.description,
      digitalAccess: {
        hasDigital: Boolean(rawBook.digitalAccess?.hasDigital),
        accessType: rawBook.digitalAccess?.accessType || 'None',
        licenseNote: rawBook.digitalAccess?.licenseNote || '',
        estimatedReadHours: rawBook.digitalAccess?.estimatedReadHours || 10,
        facultyOnly: false,
      },
      chapters: rawBook.chapters || [],
      status: 'active',
    });

    bookIdMap.set(rawBook.id, book);

    for (const rawCopy of rawBook.copies || []) {
      const copy = await BookCopy.create({
        bookId: book._id,
        accessionNumber: rawCopy.accessionNumber,
        status: rawCopy.status || 'Available',
        condition: rawCopy.condition || 'Good',
        notes: rawCopy.notes || '',
      });
      copyIdMap.set(rawCopy.copyId, copy);
    }
  }

  const librarian = userIdMap.get('lib-1');
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  // 3. Seed Loans with realistic relative dates around current time
  for (const rawLoan of seedModule.INITIAL_LOANS) {
    const user = userIdMap.get(rawLoan.userId);
    const book = bookIdMap.get(rawLoan.bookId);
    const copy = copyIdMap.get(rawLoan.copyId);
    if (!user || !book || !copy) continue;

    let issuedAt = new Date(now - 7 * dayMs);
    let dueAt = new Date(now + 7 * dayMs);
    let returnedAt = null;

    if (rawLoan.status === 'Overdue') {
      issuedAt = new Date(now - 20 * dayMs);
      dueAt = new Date(now - 4 * dayMs);
    } else if (rawLoan.status === 'Returned') {
      issuedAt = new Date(now - 35 * dayMs);
      dueAt = new Date(now - 21 * dayMs);
      returnedAt = new Date(now - 22 * dayMs);
    } else if (rawLoan.id === 'ln-103') {
      // Due within 3 days for realistic dashboard reminder
      issuedAt = new Date(now - 12 * dayMs);
      dueAt = new Date(now + 2 * dayMs);
    }

    await Loan.create({
      userId: user._id,
      bookId: book._id,
      bookCopyId: copy._id,
      accessionNumber: copy.accessionNumber,
      issuedBy: librarian?._id || null,
      returnedBy: rawLoan.status === 'Returned' ? librarian?._id || null : null,
      issuedAt,
      dueAt,
      returnedAt,
      status: rawLoan.status,
      renewalCount: rawLoan.renewalsUsed || 0,
    });
  }

  // 4. Seed Reservations
  for (const rawRes of seedModule.INITIAL_RESERVATIONS) {
    const user = userIdMap.get(rawRes.userId);
    const book = bookIdMap.get(rawRes.bookId);
    if (!user || !book) continue;
    await Reservation.create({
      userId: user._id,
      bookId: book._id,
      queuePosition: rawRes.queuePosition,
      status: rawRes.status,
    });
  }

  // 5. Seed Book Requests
  for (const rawReq of seedModule.INITIAL_BOOK_REQUESTS) {
    const user = userIdMap.get(rawReq.userId);
    if (!user) continue;
    await BookRequest.create({
      userId: user._id,
      title: rawReq.title,
      author: rawReq.author,
      subject: rawReq.subject,
      isbn: rawReq.isbn === 'Not specified' ? '' : rawReq.isbn,
      reason: rawReq.reason,
      urgency: rawReq.urgency,
      status: rawReq.status,
      reviewNote: rawReq.librarianNote || '',
      reviewedBy: rawReq.status !== 'Pending' ? librarian?._id || null : null,
      reviewedAt: rawReq.status !== 'Pending' ? new Date() : null,
    });
  }

  // 6. Seed Announcements
  for (const rawAnn of seedModule.INITIAL_ANNOUNCEMENTS) {
    await Announcement.create({
      title: rawAnn.title,
      body: rawAnn.content,
      category: rawAnn.category,
      audience: 'all',
      status: rawAnn.active ? 'published' : 'archived',
      pinned: Boolean(rawAnn.pinned),
      createdBy: librarian?._id || null,
      authorName: rawAnn.author,
    });
  }

  // 7. Seed Notifications
  for (const rawNotif of seedModule.INITIAL_NOTIFICATIONS) {
    const user = userIdMap.get(rawNotif.userId);
    if (!user) continue;
    await Notification.create({
      userId: user._id,
      roleTarget: rawNotif.roleTarget,
      type: rawNotif.type,
      title: rawNotif.title,
      message: rawNotif.message,
      link: rawNotif.link,
      readAt: rawNotif.read ? new Date() : null,
    });
  }

  // 8. Seed Reading Lists (for Student usr-1 and Faculty usr-2)
  const primaryStudent = userIdMap.get('usr-1');
  const primaryFaculty = userIdMap.get('usr-2');
  for (const rawList of seedModule.INITIAL_READING_LISTS) {
    const mappedBookIds = (rawList.bookIds || [])
      .map((oldId) => bookIdMap.get(oldId)?._id)
      .filter(Boolean);
    if (primaryStudent) {
      await ReadingList.create({
        userId: primaryStudent._id,
        name: rawList.name,
        description: rawList.description,
        bookIds: mappedBookIds,
        visibility: 'private',
      });
    }
  }
  if (primaryFaculty) {
    await ReadingList.create({
      userId: primaryFaculty._id,
      name: 'PHY-412 & Computational Physics Course Reserves',
      description: 'Recommended textbook & mathematical foundations for Spring semester.',
      bookIds: ['bk-10', 'bk-11', 'bk-1'].map((id) => bookIdMap.get(id)?._id).filter(Boolean),
      visibility: 'course',
    });
  }

  // 9. Seed Reading Progress, Notes, Flashcards, Quizzes
  if (primaryStudent) {
    for (const [oldBookId, prog] of Object.entries(seedModule.INITIAL_READING_PROGRESS)) {
      const book = bookIdMap.get(oldBookId);
      if (!book) continue;
      await ReadingProgress.create({
        userId: primaryStudent._id,
        bookId: book._id,
        currentChapterIndex: prog.currentChapterIndex,
        progressPercent: prog.progressPercent,
        status: prog.status,
        fontSize: prog.fontSize,
        bookmarks: (prog.bookmarks || []).map((bm) => ({
          chapterIndex: bm.chapterIndex,
          chapterTitle: bm.chapterTitle,
          snippet: bm.snippet,
        })),
        lastReadAt: new Date(now - 2 * 60 * 60 * 1000),
      });
    }
  }

  for (const rawNote of seedModule.INITIAL_NOTES) {
    const user = userIdMap.get(rawNote.userId);
    const book = bookIdMap.get(rawNote.bookId);
    if (!user || !book) continue;
    await StudyNote.create({
      userId: user._id,
      bookId: book._id,
      chapterTitle: rawNote.chapterTitle,
      title: rawNote.title,
      content: rawNote.content,
      tags: rawNote.tags || [],
      isPinned: Boolean(rawNote.isPinned),
    });
  }

  for (const rawCard of seedModule.INITIAL_FLASHCARDS) {
    const book = bookIdMap.get(rawCard.bookId);
    if (!book) continue;
    await Flashcard.create({
      userId: null,
      bookId: book._id,
      chapter: rawCard.chapter,
      front: rawCard.front,
      back: rawCard.back,
      difficulty: rawCard.difficulty,
      status: rawCard.status,
    });
  }

  for (const rawQuiz of seedModule.INITIAL_QUIZZES) {
    const book = bookIdMap.get(rawQuiz.bookId);
    if (!book) continue;
    await Quiz.create({
      bookId: book._id,
      title: rawQuiz.title,
      chapter: rawQuiz.chapter,
      isPlusOnly: Boolean(rawQuiz.isPlusOnly),
      questions: (rawQuiz.questions || []).map((q) => ({
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      })),
    });
  }

  console.log(
    `Seeded ${userIdMap.size} users, ${bookIdMap.size} books, ${copyIdMap.size} copies, loans, reservations, StudyMate data, and settings.`
  );
  await disconnectDatabase();
}

seedDevelopmentDatabase().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDatabase();
  process.exit(1);
});
