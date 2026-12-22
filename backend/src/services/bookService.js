import { Book } from '../models/Book.js';
import { BookCopy } from '../models/BookCopy.js';
import { Loan } from '../models/Loan.js';
import { ApiError } from '../utils/apiError.js';
import { parsePagination } from '../utils/pagination.js';
import { recordAudit } from '../utils/audit.js';
import { createWithAccession } from '../utils/accession.js';

export function sanitizeBookForPublic(bookDoc, copies = []) {
  const obj = typeof bookDoc.toJSON === 'function' ? bookDoc.toJSON() : { ...bookDoc };
  const safeCopies = copies.map((c) => {
    const copyObj = typeof c.toJSON === 'function' ? c.toJSON() : { ...c };
    return copyObj;
  });

  const totalCopies = safeCopies.length;
  const availableCopies = safeCopies.filter((c) => c.status === 'Available').length;
  const issuedCopies = safeCopies.filter((c) => c.status === 'Issued').length;
  const reservedCopies = safeCopies.filter((c) => c.status === 'Reserved').length;
  const damagedCopies = safeCopies.filter(
    (c) => c.status === 'Damaged' || c.status === 'Lost' || c.status === 'Maintenance'
  ).length;

  // Never expose full digital chapter text directly on unauthenticated/catalogue list payloads;
  // expose chapter titles/outline and let /digital-books/:id/access gate full text.
  const chapterOutlines = (obj.chapters || []).map((ch) => ({
    number: ch.number,
    title: ch.title,
    readTime: ch.readTime,
  }));

  return {
    ...obj,
    chapters: chapterOutlines,
    chapterCount: chapterOutlines.length,
    copies: safeCopies,
    availabilitySummary: {
      totalCopies,
      availableCopies,
      issuedCopies,
      reservedCopies,
      damagedCopies,
      isPhysicallyAvailable: availableCopies > 0,
    },
  };
}

export async function attachCopiesToBooks(bookDocs) {
  if (!bookDocs.length) return [];
  const bookIds = bookDocs.map((b) => b._id);
  const copies = await BookCopy.find({ bookId: { $in: bookIds } }).sort({ accessionNumber: 1 });
  const map = new Map();
  for (const c of copies) {
    const key = c.bookId.toString();
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(c);
  }
  return bookDocs.map((b) => sanitizeBookForPublic(b, map.get(b._id.toString()) || []));
}

export async function listBooks(query = {}, user = null) {
  const { page, limit, skip } = parsePagination(query, { defaultLimit: 50, maxLimit: 100 });
  const filter = {};

  const isLibrarian = user?.role === 'librarian';
  if (!isLibrarian || query.includeArchived !== 'true') {
    filter.status = 'active';
  }

  if (!isLibrarian && user?.role !== 'faculty') {
    // Student / public users do not see facultyOnly restricted resources if flagged
    filter['digitalAccess.facultyOnly'] = { $ne: true };
  }

  if (query.category && query.category !== 'All') {
    filter.category = query.category;
  }

  if (query.difficulty && query.difficulty !== 'All') {
    filter.difficulty = query.difficulty;
  }

  if (query.author && query.author !== 'All') {
    filter.author = { $regex: escapeRegex(query.author), $options: 'i' };
  }

  if (query.format === 'digital') {
    filter['digitalAccess.hasDigital'] = true;
  }

  if (query.q && query.q.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim()), 'i');
    filter.$or = [
      { title: rx },
      { author: rx },
      { isbn: rx },
      { category: rx },
      { subjects: rx },
      { tags: rx },
    ];
  }

  const sortOrder = query.order === 'asc' ? 1 : -1;
  let sortObj = { createdAt: -1 };
  if (query.sortBy === 'title') sortObj = { title: query.order === 'desc' ? -1 : 1 };
  else if (query.sortBy === 'rating') sortObj = { rating: sortOrder, reviewCount: -1 };
  else if (query.sortBy === 'publishedYear') sortObj = { publishedYear: sortOrder };

  let books = await Book.find(filter).sort(sortObj);
  let enriched = await attachCopiesToBooks(books);

  if (query.availability === 'available') {
    enriched = enriched.filter((b) => b.availabilitySummary.availableCopies > 0);
  } else if (query.availability === 'unavailable') {
    enriched = enriched.filter((b) => b.availabilitySummary.availableCopies === 0);
  }

  const total = enriched.length;
  const items = enriched.slice(skip, skip + limit);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getBookById(bookId, user = null) {
  const book = await Book.findById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }
  if (book.status === 'archived' && user?.role !== 'librarian') {
    throw new ApiError(404, 'Book is no longer active in the catalogue');
  }
  if (book.digitalAccess?.facultyOnly && !['faculty', 'librarian'].includes(user?.role)) {
    throw new ApiError(403, 'This resource is restricted to Faculty and Library staff');
  }
  const copies = await BookCopy.find({ bookId: book._id }).sort({ accessionNumber: 1 });
  return sanitizeBookForPublic(book, copies);
}

export async function createBook(payload, actorUserId) {
  // A librarian may type an accession number; otherwise the server assigns the next one.
  const providedAccession = payload.initialAccession?.trim().toUpperCase() || '';
  if (providedAccession && (await BookCopy.exists({ accessionNumber: providedAccession }))) {
    throw new ApiError(409, `Accession number ${providedAccession} already exists`);
  }

  const subjects = Array.isArray(payload.subjects)
    ? payload.subjects
    : typeof payload.subjects === 'string'
    ? payload.subjects.split(',').map((s) => s.trim()).filter(Boolean)
    : [payload.category || 'General'];

  const hasDigital = Boolean(payload.hasDigital ?? payload.digitalAccess?.hasDigital);
  const accessType = hasDigital
    ? payload.accessType || payload.digitalAccess?.accessType || 'University Licensed'
    : 'None';

  const book = await Book.create({
    title: payload.title,
    subtitle: payload.subtitle || 'University Library Catalogue Edition',
    author: payload.author,
    isbn: payload.isbn?.trim() || undefined,
    description: payload.description || '',
    category: payload.category || 'Computer Science',
    difficulty: payload.difficulty || 'Intermediate',
    publisher: payload.publisher || 'Academic Press',
    publishedYear: Number(payload.publishedYear || payload.publicationYear) || new Date().getFullYear(),
    edition: payload.edition || '1st Edition',
    pages: Number(payload.pages) || 350,
    language: payload.language || 'English',
    coverImage: payload.coverImage || '',
    coverTheme: payload.coverTheme || {
      bg: 'from-indigo-600 to-slate-800',
      accent: '#818CF8',
      badge: (payload.category || 'BOOK').slice(0, 12).toUpperCase(),
    },
    subjects,
    tags: payload.tags || ['catalogue', 'new-arrival'],
    relatedTopics: payload.relatedTopics || [payload.category || 'General'],
    location: {
      floor: payload.floor || payload.location?.floor || '2nd Floor',
      section: payload.section || payload.location?.section || 'General Collection',
      rack: payload.rack || payload.location?.rack || 'Rack G-01',
      shelf: payload.shelf || payload.location?.shelf || 'Shelf 1',
      callNumber: payload.callNumber || payload.location?.callNumber || '001.1 LIB',
    },
    digitalAccess: {
      hasDigital,
      accessType,
      licenseNote: hasDigital
        ? payload.licenseNote || 'Authorised Campus Digital Edition'
        : 'Physical Print Edition Only',
      estimatedReadHours: Number(payload.estimatedReadHours) || 10,
      facultyOnly: Boolean(payload.facultyOnly ?? payload.digitalAccess?.facultyOnly),
    },
    chapters:
      Array.isArray(payload.chapters) && payload.chapters.length
        ? payload.chapters
        : hasDigital
        ? [
            {
              number: 1,
              title: 'Chapter 1: Foundations & Overview',
              readTime: '18 min',
              content: [
                `Welcome to the authorised digital edition of ${payload.title} by ${payload.author}.`,
                payload.description ||
                  'This text provides comprehensive coverage of core concepts, examples, and analytical frameworks.',
              ],
            },
          ]
        : [],
  });

  const buildInitialCopy = (accessionNumber) =>
    BookCopy.create({
      bookId: book._id,
      accessionNumber,
      status: 'Available',
      condition: 'New',
      notes: 'Initial catalogued copy',
    });
  let copy;
  try {
    copy = providedAccession
      ? await buildInitialCopy(providedAccession)
      : await createWithAccession(buildInitialCopy);
  } catch (err) {
    // Do not leave a title with no copy behind if numbering failed.
    await Book.deleteOne({ _id: book._id });
    if (err?.code === 11000) {
      throw new ApiError(409, 'Accession number already exists');
    }
    throw err;
  }

  await recordAudit({
    actorUserId,
    action: 'BOOK_CREATED',
    entityType: 'Book',
    entityId: book._id,
    metadata: { title: book.title, accessionNumber: copy.accessionNumber },
  });

  return sanitizeBookForPublic(book, [copy]);
}

export async function updateBook(bookId, payload, actorUserId) {
  const book = await Book.findById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }

  const scalarFields = [
    'title',
    'subtitle',
    'author',
    'description',
    'category',
    'difficulty',
    'publisher',
    'publishedYear',
    'edition',
    'pages',
    'language',
    'coverImage',
    'status',
  ];

  for (const field of scalarFields) {
    if (payload[field] !== undefined) {
      book[field] = payload[field];
    }
  }

  if (payload.isbn !== undefined) {
    book.isbn = payload.isbn?.trim() || undefined;
  }

  if (payload.subjects !== undefined) {
    book.subjects = Array.isArray(payload.subjects)
      ? payload.subjects
      : String(payload.subjects).split(',').map((s) => s.trim()).filter(Boolean);
  }

  if (payload.location) {
    book.location = { ...book.location.toObject(), ...payload.location };
  }

  if (payload.digitalAccess) {
    book.digitalAccess = { ...book.digitalAccess.toObject(), ...payload.digitalAccess };
  }

  await book.save();

  await recordAudit({
    actorUserId,
    action: 'BOOK_UPDATED',
    entityType: 'Book',
    entityId: book._id,
    metadata: { title: book.title },
  });

  const copies = await BookCopy.find({ bookId: book._id }).sort({ accessionNumber: 1 });
  return sanitizeBookForPublic(book, copies);
}

export async function archiveBook(bookId, actorUserId) {
  const book = await Book.findById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }

  const activeLoans = await Loan.countDocuments({
    bookId: book._id,
    status: { $in: ['Active', 'Overdue'] },
  });
  if (activeLoans > 0) {
    throw new ApiError(
      409,
      `Cannot archive "${book.title}" while ${activeLoans} active/overdue loan(s) are still checked out`
    );
  }

  book.status = 'archived';
  await book.save();

  await recordAudit({
    actorUserId,
    action: 'BOOK_ARCHIVED',
    entityType: 'Book',
    entityId: book._id,
    metadata: { title: book.title },
  });

  return book;
}

export async function listBookCopies(bookId) {
  const book = await Book.findById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }
  return BookCopy.find({ bookId }).sort({ accessionNumber: 1 });
}

export async function addBookCopy(bookId, payload, actorUserId) {
  const book = await Book.findById(bookId);
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }

  const providedAccession = payload.accessionNumber?.trim().toUpperCase() || '';
  if (providedAccession && (await BookCopy.exists({ accessionNumber: providedAccession }))) {
    throw new ApiError(409, `Accession number ${providedAccession} already exists`);
  }

  const buildCopy = (accessionNumber) =>
    BookCopy.create({
      bookId: book._id,
      accessionNumber,
      location: payload.location || '',
      condition: payload.condition || 'New',
      notes: payload.notes || '',
      status: 'Available',
    });
  const copy = providedAccession
    ? await buildCopy(providedAccession)
    : await createWithAccession(buildCopy);
  const accessionNumber = copy.accessionNumber;

  await recordAudit({
    actorUserId,
    action: 'COPY_ADDED',
    entityType: 'BookCopy',
    entityId: copy._id,
    metadata: { bookId: book._id.toString(), accessionNumber },
  });

  return copy;
}

export async function updateBookCopy(copyId, payload, actorUserId) {
  const copy = await BookCopy.findById(copyId);
  if (!copy) {
    throw new ApiError(404, 'Physical copy not found');
  }

  if (copy.status === 'Issued' && payload.status && payload.status !== 'Issued') {
    const activeLoan = await Loan.exists({
      bookCopyId: copy._id,
      status: { $in: ['Active', 'Overdue'] },
    });
    if (activeLoan) {
      throw new ApiError(409, 'Return the active loan before changing this copy status');
    }
  }

  if (payload.status !== undefined) copy.status = payload.status;
  if (payload.condition !== undefined) copy.condition = payload.condition;
  if (payload.notes !== undefined) copy.notes = payload.notes;
  if (payload.location !== undefined) copy.location = payload.location;

  await copy.save();

  await recordAudit({
    actorUserId,
    action: 'COPY_UPDATED',
    entityType: 'BookCopy',
    entityId: copy._id,
    metadata: { status: copy.status, condition: copy.condition },
  });

  return copy;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
