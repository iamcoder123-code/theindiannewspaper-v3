import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import MagazineFooter from "@/components/MagazineFooter";

const TRUST_NAV = [
  { label: "ABOUT US", href: "/about" },
  { label: "EDITORIAL POLICY", href: "/editorial-policy" },
  { label: "PRIVACY POLICY", href: "/privacy-policy" },
  { label: "TERMS OF USE", href: "/terms" },
  { label: "CONTACT NEWSROOM", href: "/contact" },
];

export default function TrustPageLayout({
  kicker = "PUBLICATION STANDARDS",
  title,
  subtitle,
  updatedDate = "DECEMBER 2026",
  currentPath = "",
  sections = [],
  children,
}) {
  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundColor: "var(--paper-bg)",
        color: "var(--ink-primary)",
      }}
    >
      <SiteHeader />

      {/* ================= 1. EDGE-TO-EDGE EDITORIAL MASTHEAD ================= */}
      <header
        className="w-full border-b px-5 py-12 sm:px-8 sm:py-16 lg:px-14 xl:px-16"
        style={{ borderColor: "var(--hairline-strong)" }}
      >
        <div className="font-ui flex flex-wrap items-center justify-between gap-4 text-[11px] font-extrabold tracking-[0.22em] uppercase">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 transition hover:text-[#d91e26]"
              style={{ color: "var(--ink-muted)" }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>FRONT PAGE</span>
            </Link>
            <span style={{ color: "var(--ink-muted)" }}>/</span>
            <span className="bg-[#d91e26] px-3 py-1 text-white">{kicker}</span>
          </div>

          <span style={{ color: "var(--ink-muted)" }}>
            LAST UPDATED: {updatedDate}
          </span>
        </div>

        <div className="mt-7 max-w-5xl">
          <h1
            className="font-magazine leading-[0.96] font-bold tracking-[-0.015em] uppercase"
            style={{ fontSize: "clamp(2.6rem, 5vw, 5.1rem)" }}
          >
            {title}
            <span style={{ color: "var(--brand-red)" }}>.</span>
          </h1>

          {subtitle && (
            <p
              className="font-ui mt-5 max-w-3xl text-base leading-relaxed sm:text-lg"
              style={{ color: "var(--ink-secondary)" }}
            >
              {subtitle}
            </p>
          )}
        </div>
      </header>

      {/* ================= 2. 2-COLUMN READING STAGE ================= */}
      <main className="w-full px-5 py-12 sm:px-8 sm:py-16 lg:px-14 xl:px-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 xl:gap-16">
          {/* Left 8 Cols: Structured Policy / Editorial Content */}
          <div className="space-y-10 lg:col-span-8">
            {sections.map((sec, idx) => (
              <section
                key={sec.id || idx}
                id={sec.id}
                className="border-b pb-10 last:border-b-0"
                style={{ borderColor: "var(--hairline)" }}
              >
                <div className="flex items-baseline gap-4">
                  <span className="font-ui text-xs font-extrabold tracking-[0.22em] text-[#d91e26]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h2 className="font-magazine text-2xl leading-tight font-bold uppercase sm:text-3xl">
                    {sec.heading}
                  </h2>
                </div>

                <div
                  className="font-ui mt-5 space-y-4 text-base leading-[1.85] sm:text-[17px]"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  {sec.paragraphs?.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="mt-4 space-y-3 pt-1">
                      {sec.bullets.map((item, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-3.5">
                          <span className="mt-2.5 h-2 w-2 shrink-0 bg-[#d91e26]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}

            {children}
          </div>

          {/* Right 4 Cols: Sticky Publication Directory & Trust Badge */}
          <aside className="lg:col-span-4">
            <div className="space-y-7 lg:sticky lg:top-28">
              {/* Newsroom Verification Slab */}
              <div className="border border-white/15 bg-[#0a0a0c] p-6 text-[#f5f2eb]">
                <div className="font-ui flex items-center gap-2.5 border-b border-white/12 pb-4 text-[10px] font-extrabold tracking-[0.22em] text-[#ff4d52] uppercase">
                  <ShieldCheck className="h-4 w-4 text-[#d91e26]" />
                  <span>VERIFIED NEWSROOM DESK</span>
                </div>

                <div className="font-ui mt-5 space-y-3.5 text-xs text-white/75">
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.18em] text-white/45 uppercase">
                      PUBLICATION
                    </div>
                    <div className="mt-0.5 font-bold tracking-[0.12em] text-white uppercase">
                      THE INDIAN NEWSPAPER
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.18em] text-white/45 uppercase">
                      CHIEF EDITOR
                    </div>
                    <div className="mt-0.5 font-bold tracking-[0.12em] text-white uppercase">
                      SANDEEP SINGH
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold tracking-[0.18em] text-white/45 uppercase">
                      NEWSROOM LOCATION
                    </div>
                    <div className="mt-0.5">New Delhi, India (IST)</div>
                  </div>
                </div>
              </div>

              {/* Trust & Policy Quick Links */}
              <div
                className="border p-6"
                style={{
                  backgroundColor: "var(--paper-surface)",
                  borderColor: "var(--hairline)",
                }}
              >
                <div
                  className="font-ui mb-4 border-b pb-3 text-[11px] font-extrabold tracking-[0.22em] uppercase"
                  style={{ borderColor: "var(--hairline-strong)" }}
                >
                  PUBLICATION CHARTER
                </div>

                <nav className="font-ui divide-y text-xs font-bold tracking-[0.16em] uppercase">
                  {TRUST_NAV.map((item) => {
                    const isActive = currentPath === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="group flex items-center justify-between py-3.5 transition-colors"
                        style={{
                          borderColor: "var(--hairline)",
                          color: isActive
                            ? "var(--brand-red)"
                            : "var(--ink-secondary)",
                        }}
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <MagazineFooter />
    </div>
  );
}