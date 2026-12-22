import mongoose from 'mongoose';

const librarySettingSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'default' },
    studentLoanDays: { type: Number, default: 14, min: 1, max: 90 },
    facultyLoanDays: { type: Number, default: 28, min: 1, max: 180 },
    studentMaxLoans: { type: Number, default: 5, min: 1, max: 25 },
    facultyMaxLoans: { type: Number, default: 10, min: 1, max: 50 },
    maxRenewals: { type: Number, default: 2, min: 0, max: 10 },
    renewalExtensionDays: { type: Number, default: 7, min: 1, max: 30 },
    reservationHoldHours: { type: Number, default: 48, min: 6, max: 240 },
    overdueFinePerDayPaise: { type: Number, default: 500, min: 0 },
    fineGraceDays: { type: Number, default: 0, min: 0, max: 30 },
    maxFinePaise: { type: Number, default: 50000, min: 0 },
    requireFacultyApproval: { type: Boolean, default: true },
    libraryName: { type: String, default: 'LibConnect Central University Library' },
    contactEmail: { type: String, default: 'library@univ.edu.in' },
    openingHours: { type: String, default: 'Mon–Sat: 8:00 AM – 10:00 PM' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.overdueFinePerDay = Number(((ret.overdueFinePerDayPaise || 0) / 100).toFixed(2));
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const LibrarySetting = mongoose.model('LibrarySetting', librarySettingSchema);
