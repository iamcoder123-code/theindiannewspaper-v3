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

function escapeXml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildUrlTag({ loc, lastmod, changefreq, priority }) {
  return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

export async function GET() {
  const nowIso = new Date().toISOString();

  const entries = [
    { loc: BASE_URL, lastmod: nowIso, changefreq: "hourly", priority: "1.0" },
    ...DESK_ROUTES.map((desk) => ({
      loc: `${BASE_URL}/${desk}`,
      lastmod: nowIso,
      changefreq: "hourly",
      priority: "0.85",
    })),
    ...STATIC_ROUTES.map((route) => ({
      loc: `${BASE_URL}/${route}`,
      lastmod: nowIso,
      changefreq: "monthly",
      priority: "0.5",
    })),
  ];

  try {
    await connectDB();
    const publishedArticles = await Article.find({ status: "published" })
      .select("slug category updatedAt createdAt")
      .sort({ createdAt: -1 })
      .limit(1000)
      .lean();

    for (const art of publishedArticles) {
      if (!art.slug || !art.category) continue;
      const dt = art.updatedAt || art.createdAt;
      entries.push({
        loc: `${BASE_URL}/${String(art.category).toLowerCase()}/${art.slug}`,
        lastmod: dt ? new Date(dt).toISOString() : nowIso,
        changefreq: "daily",
        priority: "0.9",
      });
    }
  } catch (err) {
    console.error("Sitemap DB fetch error:", err);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(buildUrlTag).join("\n")}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}