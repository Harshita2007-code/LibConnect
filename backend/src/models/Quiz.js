import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, trim: true, default: '' },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    chapter: { type: String, trim: true, default: '' },
    isPlusOnly: { type: Boolean, default: false },
    questions: { type: [questionSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.bookId = ret.bookId ? ret.bookId.toString() : ret.bookId;
        ret.questions = (ret.questions || []).map((q) => ({
          ...q,
          id: q._id ? q._id.toString() : q.id,
        }));
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Quiz = mongoose.model('Quiz', quizSchema);
