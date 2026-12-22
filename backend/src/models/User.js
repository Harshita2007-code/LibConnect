import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['librarian', 'faculty', 'student'],
      required: true,
      index: true,
    },
    roleLabel: { type: String, trim: true, default: '' },
    memberId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    department: { type: String, trim: true, default: 'General Studies' },
    enrollmentNumber: { type: String, trim: true, default: '' },
    employeeId: { type: String, trim: true, default: '' },
    accountStatus: {
      type: String,
      enum: ['pending', 'active', 'suspended'],
      default: 'active',
      index: true,
    },
    maxBooksAllowed: { type: Number, default: 5, min: 0, max: 50 },
    yearlyGoal: { type: Number, default: 12, min: 1, max: 200 },
    completedCountBase: { type: Number, default: 0, min: 0 },
    subscriptionPlan: {
      type: String,
      enum: ['free', 'plus'],
      default: 'free',
    },
    subscriptionBillingCycle: {
      type: String,
      enum: ['monthly', 'yearly'],
      default: 'yearly',
    },
    avatarInitials: { type: String, trim: true, maxlength: 4, default: '' },
    avatarColor: {
      type: String,
      default: 'bg-[#EFE9DC] text-[#2C5E4A] dark:bg-indigo-900/60 dark:text-indigo-300',
    },
    profileImage: { type: String, default: '' },
    lastLoginAt: { type: Date, default: null },
    passwordResetTokenHash: { type: String, select: false, default: null },
    passwordResetExpiresAt: { type: Date, select: false, default: null },
    refreshTokens: { type: [refreshTokenSchema], select: false, default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret.__v;
        delete ret.passwordHash;
        delete ret.passwordResetTokenHash;
        delete ret.passwordResetExpiresAt;
        delete ret.refreshTokens;
        return ret;
      },
    },
  }
);

userSchema.pre('save', function syncInitials(next) {
  if (!this.avatarInitials && this.name) {
    const parts = this.name.trim().split(/\s+/);
    this.avatarInitials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
  }
  if (!this.roleLabel) {
    if (this.role === 'librarian') this.roleLabel = 'University Librarian';
    else if (this.role === 'faculty') this.roleLabel = `Faculty (${this.department})`;
    else this.roleLabel = `Student (${this.department})`;
  }
  next();
});

export const User = mongoose.model('User', userSchema);
