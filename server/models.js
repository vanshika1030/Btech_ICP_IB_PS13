import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const opts = { timestamps: true, versionKey: false };
const userSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['USER', 'ADMIN'], default: 'USER' },
    isActive: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0, select: false },
  },
  opts,
);

const mediaSchema = new Schema(
  {
    id: String,
    type: { type: String, enum: ['image', 'video'] },
    url: String,
    publicId: String,
    w: Number,
    h: Number,
    duration: Number,
    caption: { type: String, default: '' },
    order: Number,
  },
  { _id: false },
);
const pageSchema = new Schema(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    slug: { type: String, unique: true, sparse: true },
    status: {
      type: String,
      enum: ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'UNPUBLISHED', 'DISABLED'],
      default: 'DRAFT',
      index: true,
    },
    occasion: { type: String, default: 'BIRTHDAY' },
    customOccasionLabel: { type: String, default: '' },
    occasionDate: Date,
    revealAt: { type: Date, default: null },
    recipient: {
      name: { type: String, default: '' },
      nickname: String,
      relation: String,
      age: Number,
    },
    from: { type: String, default: '' },
    language: { type: String, enum: ['ENGLISH', 'HINGLISH', 'HINDI'], default: 'ENGLISH' },
    messages: { type: [String], default: [''] },
    memories: [{ _id: false, title: String, date: String, description: String, mediaId: String }],
    media: { type: [mediaSchema], default: [] },
    theme: {
      templateId: { type: String, default: 'pastel-dream' },
      accent: { type: String, default: '#e56b8b' },
      font: { type: String, default: 'default' },
      music: { type: String, default: 'none' },
      decorations: [String],
    },
    settings: {
      wishesWall: { type: Boolean, default: true },
      showViews: { type: Boolean, default: false },
      allowDownload: { type: Boolean, default: false },
    },
    passwordHash: { type: String, select: false },
    stats: {
      views: { type: Number, default: 0 },
      uniqueViews: { type: Number, default: 0 },
      wishes: { type: Number, default: 0 },
    },
    publishedAt: Date,
  },
  opts,
);

export const User = model('User', userSchema);
export const Page = model('Page', pageSchema);
export const Template = model(
  'Template',
  new Schema(
    {
      id: { type: String, unique: true },
      name: String,
      description: String,
      supportedOccasions: [String],
      defaultPalette: [String],
      fonts: [String],
      isActive: { type: Boolean, default: true },
    },
    opts,
  ),
);
export const Asset = model(
  'Asset',
  new Schema(
    {
      id: { type: String, unique: true },
      ownerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
      type: String,
      url: String,
      publicId: String,
      storage: String,
      file: String,
      mime: String,
      w: Number,
      h: Number,
      duration: Number,
      bytes: Number,
    },
    opts,
  ),
);
export const Wish = model(
  'Wish',
  new Schema(
    {
      pageId: { type: Schema.Types.ObjectId, ref: 'Page', index: true },
      name: String,
      message: String,
      emoji: String,
      visitorHash: { type: String, select: false },
      isHidden: { type: Boolean, default: false },
    },
    opts,
  ),
);
const viewSchema = new Schema(
  {
    pageId: { type: Schema.Types.ObjectId, ref: 'Page', index: true },
    visitorHash: { type: String, select: false },
    bucket: Number,
  },
  opts,
);
viewSchema.index({ pageId: 1, visitorHash: 1, bucket: 1 }, { unique: true });
export const PageView = model('PageView', viewSchema);
export async function connectDatabase(uri) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 6000 });
  await Promise.all([User.init(), Page.init(), Template.init(), Asset.init(), PageView.init()]);
}
