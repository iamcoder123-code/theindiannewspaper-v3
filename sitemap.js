import { connectDB } from "@/lib/mongodb";
import Article from "@/models/Article";

export const dynamic = "force-dynamic";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.theindiannewspaper.com";

const DESK_ROUTES = [
  "latest",
  "daily",
  "politics",
  "technology",
  "world",
  "health",
  "entertainment",
];

const STATIC_ROUTES = [
  "about",
  "editorial-policy",
  "privacy-policy",
  "terms",
  "contact",
];

export default async function sitemap() {
  const now = new Date();

  const baseEntries = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1.0,
    },
    ...DESK_ROUTES.map((desk) => ({
      url: `${BASE_URL}/${desk}`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.85,
    })),
    ...STATIC_ROUTES.map((route) => ({
      url: `${BASE_URL}/${route}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    })),
  ];

  try {
    await connectDB();
    const publishedArticles = await Article.find({ status: "published" })
      .select("slug category updatedAt createdAt")
      .sort({ createdAt: -1 })
      .limit(1000)
      .lean();

    const articleEntries = publishedArticles.map((art) => ({
      url: `${BASE_URL}/${String(art.category).toLowerCase()}/${art.slug}`,
      lastModified: art.updatedAt || art.createdAt || now,
      changeFrequency: "daily",
      priority: 0.9,
    }));

    return [...baseEntries, ...articleEntries];
  } catch {
    return baseEntries;
  }
}