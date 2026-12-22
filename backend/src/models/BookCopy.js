import mongoose from 'mongoose';

const bookCopySchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
      index: true,
    },
    accessionNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    location: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Available', 'Issued', 'Reserved', 'Maintenance', 'Damaged', 'Lost'],
      default: 'Available',
      index: true,
    },
    condition: {
      type: String,
      enum: ['New', 'Good', 'Fair', 'Damaged'],
      default: 'New',
    },
    notes: { type: String, trim: true, default: '' },
    acquiredAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.copyId = ret._id.toString();
        ret.barcode = ret.accessionNumber;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const BookCopy = mongoose.model('BookCopy', bookCopySchema);
