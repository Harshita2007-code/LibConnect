import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, trim: true, default: 'General' },
    audience: {
      type: String,
      enum: ['all', 'faculty', 'student'],
      default: 'all',
      index: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    pinned: { type: Boolean, default: false },
    publishAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, default: null },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    authorName: { type: String, trim: true, default: 'Library Administration' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.content = ret.body;
        ret.author = ret.authorName;
        ret.active = ret.status === 'published';
        ret.createdAtDate = ret.createdAt ? new Date(ret.createdAt).toISOString().split('T')[0] : null;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Announcement = mongoose.model('Announcement', announcementSchema);
