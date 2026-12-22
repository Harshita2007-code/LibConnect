import mongoose from 'mongoose';

const bookRequestSchema = new mongoose.Schema(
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
      default: null,
    },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    author: { type: String, trim: true, default: 'Unknown / Any Standard Edition' },
    subject: { type: String, trim: true, default: 'Computer Science' },
    isbn: { type: String, trim: true, default: '' },
    reason: { type: String, required: true, trim: true, maxlength: 1000 },
    urgency: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Approved', 'Rejected', 'Cancelled', 'Fulfilled'],
      default: 'Pending',
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: { type: Date, default: null },
    reviewNote: { type: String, trim: true, default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.librarianNote = ret.reviewNote || '';
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const BookRequest = mongoose.model('BookRequest', bookRequestSchema);
