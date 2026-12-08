import TrustPageLayout from "@/components/TrustPageLayout";

export const metadata = {
  title: "Terms of Use — THE INDIAN NEWSPAPER",
  description:
    "Terms and conditions governing access to content, intellectual property, and usage of The Indian Newspaper.",
};

const SECTIONS = [
  {
    id: "acceptance",
    heading: "Acceptance of Terms",
    paragraphs: [
      "By accessing or reading www.theindiannewspaper.com, you agree to comply with these Terms of Use and all applicable laws of India. If you do not agree with these terms, please refrain from using the site.",
    ],
  },
  {
    id: "ip",
    heading: "Intellectual Property & Republishing",
    paragraphs: [
      "All original articles, headlines, layouts, custom graphics, and editorial compilations published on The Indian Newspaper are protected by copyright law.",
    ],
    bullets: [
      "You may share links to our articles freely on social media, messaging platforms, and blogs with clear attribution.",
      "Copying, scraping, or republishing full articles without prior written permission from the editorial desk is prohibited.",
      "Short excerpts may be quoted for news commentary or academic reference with a direct link back to the original report.",
    ],
  },
  {
    id: "disclaimer",
    heading: "Content & Health Information Disclaimer",
    paragraphs: [
      "All news, analysis, and health/nutrition articles published on The Indian Newspaper are provided for general informational and educational purposes only. Health-related articles do not substitute for professional medical diagnosis or treatment.",
    ],
  },
  {
    id: "jurisdiction",
    heading: "Governing Law",
    paragraphs: [
      "These Terms of Use are governed by the laws of India, and any disputes arising out of the use of this publication shall be subject to the exclusive jurisdiction of the courts in New Delhi, India.",
    ],
  },
];

export default function TermsPage() {
  return (
    <TrustPageLayout
      kicker="LEGAL TERMS"
      title="TERMS OF USE"
      subtitle="Guidelines covering readership, copyright, attribution, and legal jurisdiction for The Indian Newspaper."
      currentPath="/terms"
      sections={SECTIONS}
    />
  );
}