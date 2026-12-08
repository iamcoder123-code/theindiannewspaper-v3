import HeroBanner from "@/components/HeroBanner";
import FrontPageShowcase from "@/components/FrontPageShowcase";
import MagazineSpineShelf from "@/components/MagazineSpineShelf";
import PaperDeckPulse from "@/components/PaperDeckPulse";
import MagazineFooter from "@/components/MagazineFooter";
import { getActivePoll, getPublishedArticles } from "@/lib/articles";

export const revalidate = 60;

export default async function HomePage() {
  const [articles, activePoll] = await Promise.all([
    getPublishedArticles({ limit: 24 }),
    getActivePoll(),
  ]);

  return (
    <main>
      <HeroBanner initialArticles={articles} />
      <FrontPageShowcase articles={articles} />
      <MagazineSpineShelf articles={articles} />
      <PaperDeckPulse articles={articles} initialPoll={activePoll} />
      <MagazineFooter />
    </main>
  );
}