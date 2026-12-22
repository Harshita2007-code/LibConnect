import mongoose from 'mongoose';

const reservationSchema = new mongoose.Schema(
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
    assignedCopyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'BookCopy',
      default: null,
    },
    queuePosition: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['Waiting', 'Ready for Pickup', 'Fulfilled', 'Expired', 'Cancelled'],
      default: 'Waiting',
      index: true,
    },
    readyUntil: { type: Date, default: null },
    notifiedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.requestDate = ret.createdAt ? new Date(ret.createdAt).toISOString().split('T')[0] : null;
        ret.pickupDeadline = ret.readyUntil
          ? new Date(ret.readyUntil).toISOString().slice(0, 16).replace('T', ' ')
          : null;
        delete ret.__v;
        return ret;
      },
    },
  }
);

reservationSchema.index({ bookId: 1, status: 1, queuePosition: 1 });

export const Reservation = mongoose.model('Reservation', reservationSchema);
