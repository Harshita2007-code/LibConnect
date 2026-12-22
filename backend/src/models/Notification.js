import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    roleTarget: {
      type: String,
      enum: ['student', 'faculty', 'librarian'],
      default: 'student',
    },
    type: {
      type: String,
      enum: ['due', 'reservation', 'request', 'announcement', 'account', 'loan'],
      default: 'announcement',
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    relatedEntityType: { type: String, default: '' },
    relatedEntityId: { type: String, default: '' },
    link: { type: String, default: '' },
    readAt: { type: Date, default: null },
    dedupeKey: { type: String, unique: true, sparse: true, default: undefined },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.read = Boolean(ret.readAt);
        delete ret.__v;
        return ret;
      },
    },
  }
);

notificationSchema.index({ userId: 1, createdAt: -1 });

export const Notification = mongoose.model('Notification', notificationSchema);
