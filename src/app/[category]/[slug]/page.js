import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Article from "@/models/Article";
import SiteHeader from "@/components/SiteHeader";
import ArticleReader from "@/components/ArticleReader";
import MagazineFooter from "@/components/MagazineFooter";

export const revalidate = 60;

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.theindiannewspaper.com";

function getOgImage(url = "") {
  if (!url) return `${SITE_URL}/og-default.jpg`;
  if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
    return url.replace(
      "/upload/",
      "/upload/c_fill,g_auto,f_jpg,q_auto:good,w_1200,h_630/"
    );
  }
  return url;
}

function serializeArticle(doc) {
  if (!doc) return null;
  return {
    ...doc,
    id: String(doc._id),
    _id: String(doc._id),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}

async function getArticleData(slug) {
  await connectDB();
  const articleDoc = await Article.findOne({
    slug,
    status: "published",
  }).lean();

  if (!articleDoc) return null;

  const [deskDocs, relatedDocs] = await Promise.all([
    Article.find({
      status: "published",
      category: articleDoc.category,
      _id: { $ne: articleDoc._id },
    })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
    Article.find({
      status: "published",
      _id: { $ne: articleDoc._id },
    })
      .sort({ createdAt: -1 })
      .limit(3)
      .lean(),
  ]);

  return {
    article: serializeArticle(articleDoc),
    deskArticles: deskDocs.map(serializeArticle),
    relatedArticles: relatedDocs.map(serializeArticle),
  };
}

export async function generateMetadata({ params }) {
  const { category, slug } = await params;
  const data = await getArticleData(slug);

  if (!data?.article) {
    return {
      title: "Report Not Found",
      robots: { index: false, follow: false },
    };
  }

  const { article } = data;
  const canonicalUrl = `${SITE_URL}/${String(article.category || category).toLowerCase()}/${article.slug}`;
  const ogImg = getOgImage(article.imageUrl);
  const desc = article.summary || article.hindiSubline || article.title;

  return {
    title: article.title,
    description: desc,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title: article.title,
      description: desc,
      siteName: "THE INDIAN NEWSPAPER",
      locale: "hi_IN",
      publishedTime: article.createdAt || undefined,
      modifiedTime: article.updatedAt || article.createdAt || undefined,
      authors: [article.adminName || "Sandeep Singh"],
      section: article.category,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: desc,
      images: [ogImg],
    },
  };
}

export default async function ArticlePage({ params }) {
  const { category, slug } = await params;
  const data = await getArticleData(slug);

  if (!data?.article) {
    notFound();
  }

  const { article, deskArticles, relatedArticles } = data;
  const canonicalUrl = `${SITE_URL}/${String(article.category || category).toLowerCase()}/${article.slug}`;
  const ogImg = getOgImage(article.imageUrl);

  const newsArticleSchema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: article.title,
    description: article.summary || article.hindiSubline || article.title,
    image: [ogImg],
    datePublished: article.createdAt || new Date().toISOString(),
    dateModified:
      article.updatedAt || article.createdAt || new Date().toISOString(),
    author: {
      "@type": "Person",
      name: article.adminName || "Sandeep Singh",
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "NewsMediaOrganization",
      name: "The Indian Newspaper",
      url: SITE_URL,
    },
    articleSection: article.category,
    inLanguage: "hi-IN",
  };

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundColor: "var(--paper-bg)",
        color: "var(--ink-primary)",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(newsArticleSchema),
        }}
      />

      <SiteHeader activeCategory={article.category} />

      <main>
        <ArticleReader
          article={article}
          deskArticles={deskArticles}
          relatedArticles={relatedArticles}
        />
      </main>

      <MagazineFooter />
    </div>
  );
}