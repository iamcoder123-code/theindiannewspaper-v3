import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import CategoryDeskView from "@/components/CategoryDeskView";
import MagazineFooter from "@/components/MagazineFooter";
import { CATEGORIES } from "@/data/sampleNews";
import { getPublishedArticles } from "@/lib/articles";

export const revalidate = 60;

const VALID_DESKS = CATEGORIES.filter((c) => c !== "HOME");

export async function generateMetadata({ params }) {
  const { category } = await params;
  const upper = category.toUpperCase();

  if (!VALID_DESKS.includes(upper)) {
    return { title: "Section Not Found — THE INDIAN NEWSPAPER." };
  }

  return {
    title: `${upper} News & Analysis — THE INDIAN NEWSPAPER.`,
    description: `Latest verified ${upper.toLowerCase()} news, daily dispatches, and in-depth reporting from The Indian Newspaper.`,
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { category } = await params;
  const resolvedSearch = await searchParams;
  const upper = category.toUpperCase();

  if (!VALID_DESKS.includes(upper)) {
    notFound();
  }

  const initialQuery =
    typeof resolvedSearch?.q === "string" ? resolvedSearch.q : "";

  const deskStories = await getPublishedArticles({
    category: upper === "LATEST" ? null : upper,
    limit: 30,
  });

  return (
    <>
      <SiteHeader activeCategory={upper} />
      <main>
        <CategoryDeskView
          categoryName={upper}
          articles={deskStories}
          initialQuery={initialQuery}
        />
      </main>
      <MagazineFooter />
    </>
  );
}