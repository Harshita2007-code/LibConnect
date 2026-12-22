import mongoose from 'mongoose';

const studyNoteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
      index: true,
    },
    chapterTitle: { type: String, trim: true, default: 'General Study Note' },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    content: { type: String, required: true, trim: true, maxlength: 5000 },
    tags: { type: [String], default: [] },
    isPinned: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.bookId = ret.bookId ? ret.bookId.toString() : ret.bookId;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const StudyNote = mongoose.model('StudyNote', studyNoteSchema);
