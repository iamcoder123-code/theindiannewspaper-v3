import TrustPageLayout from "@/components/TrustPageLayout";

export const metadata = {
  title: "About Us — THE INDIAN NEWSPAPER",
  description:
    "Independent digital journalism, verified reporting, and in-depth Hindi & English news coverage from New Delhi.",
};

const SECTIONS = [
  {
    id: "mission",
    heading: "Our Mission",
    paragraphs: [
      "The Indian Newspaper is an independent digital news publication headquartered in New Delhi, India. We deliver fact-checked, clear, and accessible journalism covering national affairs, politics, technology, health, entertainment, and global developments.",
      "Our goal is simple: cut through sensationalism and clickbait to bring readers context-rich reporting in crisp, readable Hindi alongside modern editorial presentation.",
    ],
  },
  {
    id: "coverage",
    heading: "What We Cover",
    paragraphs: [
      "Our newsroom tracks developments that matter to everyday Indian readers, backed by primary sources, official filings, and scientific research:",
    ],
    bullets: [
      "Daily & National Affairs: Ground-level dispatches and breaking developments across India.",
      "Politics & Governance: Policy analysis, parliamentary developments, and electoral coverage.",
      "Technology & Digital India: AI breakthroughs, consumer hardware, and internet policy.",
      "Health & Nutrition: Evidence-based nutrition guides, wellness research, and public health updates.",
      "World & Entertainment: Geopolitics, global shifts, cinema, and streaming culture.",
    ],
  },
  {
    id: "leadership",
    heading: "Editorial Leadership & Independence",
    paragraphs: [
      "The Indian Newspaper is founded and edited by Sandeep Singh (Chief Editor) from New Delhi. We operate independently without political party affiliation or corporate editorial interference.",
      "Every published report carries a transparent byline, publication timestamp, and clear distinction between straight news reporting and analytical commentary.",
    ],
  },
];

export default function AboutPage() {
  return (
    <TrustPageLayout
      kicker="ABOUT THE PUBLICATION"
      title="ABOUT US"
      subtitle="Independent, fact-first journalism built for modern Indian readers — reported directly from New Delhi."
      currentPath="/about"
      sections={SECTIONS}
    />
  );
}