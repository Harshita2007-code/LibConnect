import mongoose from 'mongoose';

const readingListSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, trim: true, default: '', maxlength: 500 },
    bookIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
    visibility: {
      type: String,
      enum: ['private', 'course'],
      default: 'private',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.bookIds = (ret.bookIds || []).map((b) =>
          typeof b === 'object' && b._id ? b._id.toString() : b.toString()
        );
        ret.updatedDate = ret.updatedAt ? new Date(ret.updatedAt).toISOString().split('T')[0] : null;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const ReadingList = mongoose.model('ReadingList', readingListSchema);
