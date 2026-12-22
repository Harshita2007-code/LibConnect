import { asyncHandler } from '../utils/asyncHandler.js';
import {
  archiveBook,
  createBook,
  getBookById,
  listBooks,
  updateBook,
  addBookCopy,
  listBookCopies,
  updateBookCopy,
} from '../services/bookService.js';

export const getBooks = asyncHandler(async (req, res) => {
  const result = await listBooks(req.query, req.user || null);
  res.json({ success: true, ...result });
});

export const getBook = asyncHandler(async (req, res) => {
  const book = await getBookById(req.params.bookId, req.user || null);
  res.json({ success: true, book });
});

export const createBookRecord = asyncHandler(async (req, res) => {
  const coverImage = req.file ? `/uploads/covers/${req.file.filename}` : req.body.coverImage;
  const book = await createBook({ ...req.body, coverImage }, req.user._id);
  res.status(201).json({ success: true, book });
});

export const updateBookRecord = asyncHandler(async (req, res) => {
  const coverImage = req.file ? `/uploads/covers/${req.file.filename}` : req.body.coverImage;
  const payload = coverImage ? { ...req.body, coverImage } : req.body;
  const book = await updateBook(req.params.bookId, payload, req.user._id);
  res.json({ success: true, book });
});

export const archiveBookRecord = asyncHandler(async (req, res) => {
  const book = await archiveBook(req.params.bookId, req.user._id);
  res.json({ success: true, book, message: 'Book archived successfully' });
});


export const getCopiesForBook = asyncHandler(async (req, res) => {
  const copies = await listBookCopies(req.params.bookId);
  res.json({ success: true, items: copies });
});

export const createCopyForBook = asyncHandler(async (req, res) => {
  const copy = await addBookCopy(req.params.bookId, req.body, req.user._id);
  res.status(201).json({ success: true, copy });
});

export const patchCopy = asyncHandler(async (req, res) => {
  const copy = await updateBookCopy(req.params.copyId, req.body, req.user._id);
  res.json({ success: true, copy });
});