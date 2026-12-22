import { ReadingList } from '../models/ReadingList.js';
import { Book } from '../models/Book.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getMyReadingLists = asyncHandler(async (req, res) => {
  const items = await ReadingList.find({ userId: req.user._id }).sort({ updatedAt: -1 });
  res.json({ success: true, items });
});

export const createReadingList = asyncHandler(async (req, res) => {
  const list = await ReadingList.create({
    userId: req.user._id,
    name: req.body.name,
    description: req.body.description || 'Custom personal reading collection',
    visibility: req.body.visibility || 'private',
    bookIds: [],
  });
  res.status(201).json({ success: true, list });
});

export const updateReadingList = asyncHandler(async (req, res) => {
  const list = await ReadingList.findOne({ _id: req.params.id, userId: req.user._id });
  if (!list) {
    throw new ApiError(404, 'Reading list not found');
  }

  if (req.body.name !== undefined) list.name = req.body.name;
  if (req.body.description !== undefined) list.description = req.body.description;
  if (req.body.visibility !== undefined) list.visibility = req.body.visibility;

  if (req.body.toggleBookId) {
    const bookExists = await Book.exists({ _id: req.body.toggleBookId, status: 'active' });
    if (!bookExists) throw new ApiError(404, 'Book not found');
    const idStr = req.body.toggleBookId;
    const alreadyIn = list.bookIds.some((id) => id.toString() === idStr);
    if (alreadyIn) {
      list.bookIds = list.bookIds.filter((id) => id.toString() !== idStr);
    } else {
      list.bookIds.push(idStr);
    }
  } else if (Array.isArray(req.body.bookIds)) {
    list.bookIds = req.body.bookIds;
  }

  await list.save();
  res.json({ success: true, list });
});

export const deleteReadingList = asyncHandler(async (req, res) => {
  const deleted = await ReadingList.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });
  if (!deleted) {
    throw new ApiError(404, 'Reading list not found');
  }
  res.json({ success: true, message: 'Reading list deleted' });
});
