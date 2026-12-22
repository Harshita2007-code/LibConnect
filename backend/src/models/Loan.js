import mongoose from 'mongoose';

const loanSchema = new mongoose.Schema(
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
    bookCopyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BookCopy',
      required: true,
      index: true,
    },
    accessionNumber: { type: String, required: true, trim: true },
    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    returnedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    issuedAt: { type: Date, default: Date.now, required: true },
    dueAt: { type: Date, required: true, index: true },
    returnedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ['Active', 'Overdue', 'Returned', 'Lost'],
      default: 'Active',
      index: true,
    },
    renewalCount: { type: Number, default: 0, min: 0 },
    fineAmountPaise: { type: Number, default: 0, min: 0 },
    fineStatus: {
      type: String,
      enum: ['none', 'pending', 'paid', 'waived'],
      default: 'none',
    },
    fineNote: { type: String, trim: true, default: '' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.copyId = ret.bookCopyId ? ret.bookCopyId.toString() : undefined;
        ret.issueDate = ret.issuedAt ? new Date(ret.issuedAt).toISOString().split('T')[0] : null;
        ret.dueDate = ret.dueAt ? new Date(ret.dueAt).toISOString().split('T')[0] : null;
        ret.returnDate = ret.returnedAt ? new Date(ret.returnedAt).toISOString().split('T')[0] : null;
        ret.renewalsUsed = ret.renewalCount;
        ret.fineAmount = Number(((ret.fineAmountPaise || 0) / 100).toFixed(2));
        delete ret.__v;
        return ret;
      },
    },
  }
);

loanSchema.index({ userId: 1, bookId: 1, status: 1 });

export const Loan = mongoose.model('Loan', loanSchema);
