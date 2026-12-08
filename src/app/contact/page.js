import { Mail, MapPin, ShieldAlert, FileCheck2 } from "lucide-react";
import TrustPageLayout from "@/components/TrustPageLayout";

export const metadata = {
  title: "Contact Newsroom — THE INDIAN NEWSPAPER",
  description:
    "Reach The Indian Newspaper editorial desk in New Delhi for news tips, corrections, syndication, or grievance redressal.",
};

const DESK_CONTACTS = [
  {
    icon: Mail,
    kicker: "EDITORIAL & NEWS TIPS",
    title: "Newsroom Desk",
    email: "editorial@theindiannewspaper.com",
    detail:
      "Send press releases, verified news tips, story pitches, or interview requests directly to our editors.",
  },
  {
    icon: FileCheck2,
    kicker: "ACCURACY & ATTRIBUTION",
    title: "Corrections Desk",
    email: "corrections@theindiannewspaper.com",
    detail:
      "Spotted a factual error or outdated figure? Share the article URL and supporting reference for rapid review.",
  },
  {
    icon: ShieldAlert,
    kicker: "COMPLIANCE & IT RULES",
    title: "Grievance Officer",
    email: "grievance@theindiannewspaper.com",
    detail:
      "Formal content complaints and statutory notices are reviewed by Sandeep Singh, Chief Editor, New Delhi.",
  },
  {
    icon: MapPin,
    kicker: "PUBLICATION OFFICE",
    title: "New Delhi Headquarters",
    email: "contact@theindiannewspaper.com",
    detail:
      "Operating Hours: Monday – Saturday, 9:00 AM to 8:00 PM IST. Response window: 24–48 business hours.",
  },
];

export default function ContactPage() {
  return (
    <TrustPageLayout
      kicker="REACH THE DESK"
      title="CONTACT NEWSROOM"
      subtitle="Direct editorial channels for news tips, factual corrections, syndication inquiries, and statutory grievances."
      currentPath="/contact"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {DESK_CONTACTS.map((desk) => {
          const Icon = desk.icon;
          return (
            <div
              key={desk.title}
              className="flex flex-col justify-between border p-7 transition-colors hover:border-[#d91e26]"
              style={{
                backgroundColor: "var(--paper-surface)",
                borderColor: "var(--hairline)",
              }}
            >
              <div>
                <div className="font-ui flex items-center gap-2.5 text-[10px] font-extrabold tracking-[0.22em] text-[#d91e26] uppercase">
                  <Icon className="h-4 w-4" />
                  <span>{desk.kicker}</span>
                </div>

                <h2 className="font-magazine mt-3 text-2xl font-bold uppercase">
                  {desk.title}
                </h2>

                <p
                  className="font-ui mt-3 text-sm leading-relaxed"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  {desk.detail}
                </p>
              </div>

              <div
                className="mt-6 border-t pt-4"
                style={{ borderColor: "var(--hairline)" }}
              >
                <a
                  href={`mailto:${desk.email}`}
                  className="font-ui inline-block text-xs font-extrabold tracking-[0.12em] text-[#d91e26] underline-offset-4 hover:underline"
                >
                  {desk.email}
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </TrustPageLayout>
  );
}