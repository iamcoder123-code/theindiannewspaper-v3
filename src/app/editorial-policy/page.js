import TrustPageLayout from "@/components/TrustPageLayout";

export const metadata = {
  title: "Editorial & Fact-Checking Policy — THE INDIAN NEWSPAPER",
  description:
    "Our verification standards, sourcing guidelines, corrections policy, and commitment to accurate reporting.",
};

const SECTIONS = [
  {
    id: "verification",
    heading: "Verification & Sourcing Standards",
    paragraphs: [
      "Accuracy comes before speed at The Indian Newspaper. Before publishing any news dispatch, our editorial desk verifies claims against primary records, official statements, court filings, peer-reviewed studies, or multiple credible news agencies.",
    ],
    bullets: [
      "Unverified social media rumors are never published as fact.",
      "Health and nutrition articles rely on established nutritional databases and scientific literature rather than anecdotal claims.",
      "All direct quotes are checked against original transcripts, recordings, or verified public statements.",
    ],
  },
  {
    id: "corrections",
    heading: "Corrections & Updates Policy",
    paragraphs: [
      "When an error is identified in any published article, we correct it promptly and transparently. Factual corrections are updated directly in the report rather than silently buried.",
      "Readers who spot a factual inaccuracy or broken attribution can write directly to our editorial desk via our Contact page for immediate review.",
    ],
  },
  {
    id: "independence",
    heading: "Separation of Editorial & Advertising",
    paragraphs: [
      "Advertising partners, sponsors, and external networks have zero influence over our headlines, story selection, or editorial conclusions. Any future sponsored content or commercial partnerships will be clearly labeled as such.",
    ],
  },
];

export default function EditorialPolicyPage() {
  return (
    <TrustPageLayout
      kicker="JOURNALISM STANDARDS"
      title="EDITORIAL POLICY"
      subtitle="How we verify facts, attribute sources, handle corrections, and protect editorial independence."
      currentPath="/editorial-policy"
      sections={SECTIONS}
    />
  );
}