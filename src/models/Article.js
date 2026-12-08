import mongoose from "mongoose";

const ArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      required: true,
      uppercase: true,
      enum: ["DAILY", "POLITICS", "ENTERTAINMENT", "WORLD", "HEALTH", "TECHNOLOGY"],
    },
    hindiSubline: { type: String, default: "", trim: true },
    summary: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, default: "" },
    adminName: { type: String, default: "SANDEEP SINGH", uppercase: true, trim: true },
    role: { type: String, default: "CHIEF EDITOR", uppercase: true, trim: true },
    readTime: { type: String, default: "3 MIN READ" },
    watermarkWord: { type: String, default: "" },
    isDailyTop: { type: Boolean, default: true },
    isInFocus: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
    },
    seoTitle: { type: String, default: "", trim: true },
    seoDescription: { type: String, default: "", trim: true },
    tags: [{ type: String, trim: true, uppercase: true }],
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Fast compound indexes for Atlas M0 free tier
ArticleSchema.index({ status: 1, createdAt: -1 });
ArticleSchema.index({ category: 1, status: 1, createdAt: -1 });

export default mongoose.models.Article || mongoose.model("Article", ArticleSchema);