import TrustPageLayout from "@/components/TrustPageLayout";

export const metadata = {
  title: "Privacy Policy — THE INDIAN NEWSPAPER",
  description:
    "How The Indian Newspaper handles analytics, cookies, reader preferences, and user privacy.",
};

const SECTIONS = [
  {
    id: "overview",
    heading: "Information We Collect",
    paragraphs: [
      "The Indian Newspaper respects your privacy. You can read all news articles and public content on our website without creating an account or submitting personal details.",
      "When you browse our site, limited non-personal technical data (such as browser type, device category, pages viewed, and approximate region) may be collected via standard web analytics to help us improve site speed and editorial coverage.",
    ],
  },
  {
    id: "cookies",
    heading: "Cookies, Local Storage & Advertising",
    paragraphs: [
      "We use lightweight browser storage (localStorage) solely to remember your display preferences, such as Obsidian Dark Mode or Paper Mode.",
    ],
    bullets: [
      "Analytics cookies (such as Google Analytics) help us measure aggregated readership trends.",
      "Third-party advertising partners (including Google AdSense, if enabled) may use cookies to serve relevant ads based on prior visits. You can manage or opt out of personalized advertising anytime through Google Ad Settings.",
      "We never sell, rent, or trade reader email addresses or personal data to third-party data brokers.",
    ],
  },
  {
    id: "third-party",
    heading: "External Links & Embedded Media",
    paragraphs: [
      "Articles may reference external official websites, public documents, or media platforms. We are not responsible for the privacy practices of external websites linked from our reports.",
    ],
  },
  {
    id: "contact-privacy",
    heading: "Privacy Requests",
    paragraphs: [
      "If you have questions regarding this Privacy Policy or wish to request removal of any voluntarily submitted communication, please reach out through our Contact Newsroom page.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <TrustPageLayout
      kicker="READER PRIVACY"
      title="PRIVACY POLICY"
      subtitle="Transparent information on how cookies, analytics, and reader preferences are handled on The Indian Newspaper."
      currentPath="/privacy-policy"
      sections={SECTIONS}
    />
  );
}