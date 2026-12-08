import { connectDB } from "@/lib/mongodb";
import Article from "@/models/Article";
import Poll from "@/models/Poll";
import { SAMPLE_NEWS } from "@/data/sampleNews";

function formatPublishedAgo(dateInput) {
  const date = new Date(dateInput);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 2) return "JUST NOW";
  if (mins < 60) return `${mins} MIN AGO`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} HR${hrs > 1 ? "S" : ""} AGO`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} DAY${days > 1 ? "S" : ""} AGO`;

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
}

function formatWireTime(dateInput) {
  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(dateInput));
  return `${formatted.toUpperCase()} IST`;
}

export function serializeArticle(doc) {
  const created = doc.createdAt || new Date();
  return {
    id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    category: doc.category,
    hindiSubline: doc.hindiSubline || "",
    summary: doc.summary,
    content: doc.content,
    imageUrl: doc.imageUrl,
    imagePublicId: doc.imagePublicId || "",
    adminName: doc.adminName || "SANDEEP SINGH",
    role: doc.role || "CHIEF EDITOR",
    readTime: doc.readTime || "3 MIN READ",
    watermarkWord: doc.watermarkWord || doc.category,
    isDailyTop: doc.isDailyTop !== false,
    isInFocus: Boolean(doc.isInFocus),
    status: doc.status || "published",
    seoTitle: doc.seoTitle || "",
    seoDescription: doc.seoDescription || "",
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    views: doc.views || 0,
    publishedAgo: formatPublishedAgo(created),
    wireTime: formatWireTime(created),
    createdAt: new Date(created).toISOString(),
    updatedAt: new Date(doc.updatedAt || created).toISOString(),
  };
}

export async function getPublishedArticles({ category = null, limit = 30 } = {}) {
  try {
    await connectDB();
    const totalPublished = await Article.countDocuments({ status: "published" });

    // Jab tak pehli real news publish na ho, sample preview chalta rahega
    if (totalPublished === 0) {
      if (category && category !== "LATEST") {
        return SAMPLE_NEWS.filter((a) => a.category.toUpperCase() === category);
      }
      return SAMPLE_NEWS;
    }

    const query = { status: "published" };
    if (category && category !== "LATEST") {
      query.category = category.toUpperCase();
    }

    const docs = await Article.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return docs.map(serializeArticle);
  } catch (err) {
    console.error("MongoDB fetch fallback triggered:", err.message);
    return SAMPLE_NEWS;
  }
}

export async function getArticleBySlug(slug) {
  try {
    await connectDB();
    const doc = await Article.findOne({ slug, status: "published" }).lean();
    if (doc) return serializeArticle(doc);

    const totalPublished = await Article.countDocuments({ status: "published" });
    if (totalPublished === 0) {
      return SAMPLE_NEWS.find((item) => item.slug === slug) || null;
    }
    return null;
  } catch {
    return SAMPLE_NEWS.find((item) => item.slug === slug) || null;
  }
}

export async function getActivePoll() {
  try {
    await connectDB();
    const doc = await Poll.findOne({ isActive: true })
      .sort({ createdAt: -1 })
      .lean();
    if (!doc) return null;

    return {
      id: doc._id.toString(),
      kicker: "TODAY’S READER PULSE",
      question: doc.question,
      hindiQuestion: doc.hindiQuestion || "",
      options: doc.options.map((o) => ({
        id: o.id,
        label: o.label,
        votes: o.votes || 0,
      })),
      isLiveDb: true,
    };
  } catch {
    return null;
  }
}

export async function getAllAdminArticles() {
  await connectDB();
  const docs = await Article.find({}).sort({ createdAt: -1 }).limit(100).lean();
  return docs.map(serializeArticle);
}