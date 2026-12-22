import mongoose from 'mongoose';

const chapterSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    readTime: { type: String, default: '15 min' },
    content: { type: [String], default: [] },
  },
  { _id: false }
);

const bookSchema = new mongoose.Schema(
  {
    slug: { type: String, trim: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    subtitle: { type: String, trim: true, default: '' },
    author: { type: String, required: true, trim: true, maxlength: 240 },
    authors: { type: [String], default: [] },
    isbn: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      default: undefined,
    },
    description: { type: String, trim: true, default: '' },
    category: { type: String, required: true, trim: true, index: true },
    difficulty: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Intermediate',
    },
    publisher: { type: String, trim: true, default: 'Academic Press' },
    publishedYear: { type: Number, min: 1400, max: 2100, default: 2025 },
    edition: { type: String, trim: true, default: '1st Edition' },
    pages: { type: Number, min: 1, default: 320 },
    language: { type: String, trim: true, default: 'English' },
    coverImage: { type: String, trim: true, default: '' },
    coverTheme: {
      bg: { type: String, default: 'from-indigo-600 to-slate-800' },
      accent: { type: String, default: '#818CF8' },
      badge: { type: String, default: 'BOOK' },
    },
    subjects: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    relatedTopics: { type: [String], default: [] },
    rating: { type: Number, min: 0, max: 5, default: 4.7 },
    reviewCount: { type: Number, min: 0, default: 0 },
    location: {
      floor: { type: String, default: '2nd Floor' },
      section: { type: String, default: 'General Collection' },
      rack: { type: String, default: 'Rack G-01' },
      shelf: { type: String, default: 'Shelf 1' },
      callNumber: { type: String, default: '001.1 LIB' },
    },
    digitalAccess: {
      hasDigital: { type: Boolean, default: false },
      accessType: {
        type: String,
        enum: ['None', 'Public Domain', 'University Licensed', 'LibConnect Plus', 'Faculty Only'],
        default: 'None',
      },
      licenseNote: { type: String, default: 'Physical Print Edition Only' },
      estimatedReadHours: { type: Number, default: 10 },
      digitalAssetId: { type: String, default: '' },
      facultyOnly: { type: Boolean, default: false },
    },
    chapters: { type: [chapterSchema], default: [] },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        ret.publicationYear = ret.publishedYear;
        delete ret.__v;
        return ret;
      },
    },
  }
);

bookSchema.index({
  title: 'text',
  author: 'text',
  category: 'text',
  isbn: 'text',
  subjects: 'text',
  tags: 'text',
});

bookSchema.pre('save', function syncAuthors(next) {
  if ((!this.authors || this.authors.length === 0) && this.author) {
    this.authors = this.author
      .split(/[,&]/)
      .map((a) => a.trim())
      .filter(Boolean);
  }
  if (!this.isbn || !this.isbn.trim()) {
    this.isbn = undefined;
  }
  next();
});

export const Book = mongoose.model('Book', bookSchema);
