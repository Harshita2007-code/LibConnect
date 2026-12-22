import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
  {
    chapterIndex: { type: Number, required: true, min: 0 },
    chapterTitle: { type: String, required: true, trim: true },
    snippet: { type: String, trim: true, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const readingProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    currentChapterIndex: { type: Number, default: 0, min: 0 },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
    lastLocation: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Unread', 'Reading', 'Completed'],
      default: 'Reading',
    },
    fontSize: { type: Number, default: 18, min: 12, max: 32 },
    bookmarks: { type: [bookmarkSchema], default: [] },
    lastReadAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.bookId = ret.bookId ? ret.bookId.toString() : ret.bookId;
        ret.bookmarks = (ret.bookmarks || []).map((bm) => ({
          ...bm,
          id: bm._id ? bm._id.toString() : bm.id,
        }));
        delete ret.__v;
        return ret;
      },
    },
  }
);

readingProgressSchema.index({ userId: 1, bookId: 1 }, { unique: true });

export const ReadingProgress = mongoose.model('ReadingProgress', readingProgressSchema);
