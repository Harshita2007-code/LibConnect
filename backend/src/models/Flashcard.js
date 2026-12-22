import mongoose from 'mongoose';

const flashcardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
      index: true,
    },
    chapter: { type: String, trim: true, default: 'Custom Study Card' },
    front: { type: String, required: true, trim: true, maxlength: 1000 },
    back: { type: String, required: true, trim: true, maxlength: 2000 },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    status: {
      type: String,
      enum: ['unseen', 'understood', 'needs_revision'],
      default: 'unseen',
    },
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

export const Flashcard = mongoose.model('Flashcard', flashcardSchema);
