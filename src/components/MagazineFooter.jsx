"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Check, Mail } from "lucide-react";
import { CATEGORIES } from "@/data/sampleNews";

const FOOTER_DESKS = CATEGORIES.filter((c) => c !== "HOME");

const TRUST_LINKS = [
  { label: "About Us", href: "/about" },
  { label: "Editorial Policy", href: "/editorial-policy" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Contact Newsroom", href: "/contact" },
];

export default function MagazineFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative w-full overflow-hidden border-t border-white/12 bg-[#050506] text-[#f5f2eb]">
      {/* Signature Top Crimson Accent */}
      <div className="h-[3px] w-full bg-[#d91e26]" />
      <div className="paper-grain pointer-events-none absolute inset-0" />

      <div className="relative z-10 w-full px-5 pt-16 pb-10 sm:px-8 sm:pt-20 lg:px-14 xl:px-16">
        {/* ================= 1. TOP EDITORIAL BRIEFING & BACK-TO-TOP ROW ================= */}
        <div className="grid grid-cols-1 gap-10 border-b border-white/12 pb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="font-ui flex items-center gap-2.5 text-[11px] font-extrabold tracking-[0.24em] text-[#ff4d52] uppercase">
              <span className="h-2 w-2 bg-[#d91e26]" />
              <span>INDEPENDENT DIGITAL JOURNALISM • NEW DELHI</span>
            </div>

            <h2
              className="font-magazine mt-4 max-w-2xl leading-[1.04] font-bold text-white uppercase"
              style={{ fontSize: "clamp(2rem, 3.6vw, 3.5rem)" }}
            >
              SHARP REPORTING. ZERO NOISE
              <span className="text-[#d91e26]">.</span>
            </h2>

            <p className="font-ui mt-4 max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
              Verified daily coverage across national affairs, politics,
              technology, health, entertainment, and global developments —
              reported directly from New Delhi.
            </p>
          </div>

          {/* Right: Daily Dispatch Alert Box */}
          <div className="lg:col-span-5">
            <div className="border border-white/15 bg-[#0c0c0e] p-6">
              <div className="font-ui flex items-center justify-between text-[10px] font-extrabold tracking-[0.22em] uppercase">
                <span className="flex items-center gap-2 text-white">
                  <Mail className="h-3.5 w-3.5 text-[#d91e26]" />
                  MORNING DISPATCH BRIEF
                </span>
                <span className="text-white/45">FREE EDITION</span>
              </div>

              {subscribed ? (
                <div className="font-ui mt-4 flex items-center gap-2.5 border border-[#d91e26]/50 bg-[#d91e26]/10 px-4 py-3 text-xs font-bold tracking-[0.14em] text-white uppercase">
                  <Check className="h-4 w-4 text-[#ff4d52]" />
                  <span>SUBSCRIBED TO DAILY BRIEFING</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mt-4 flex flex-col gap-2.5 sm:flex-row"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    className="font-ui flex-1 border border-white/15 bg-[#050506] px-4 py-3 text-xs text-white placeholder-white/40 outline-none transition focus:border-[#d91e26]"
                  />
                  <button
                    type="submit"
                    className="font-ui shrink-0 bg-[#d91e26] px-6 py-3 text-[11px] font-extrabold tracking-[0.2em] text-white uppercase transition hover:bg-[#ef2b33]"
                  >
                    SUBSCRIBE
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* ================= 2. MULTI-COLUMN NEWSROOM DIRECTORY ================= */}
        <div className="grid grid-cols-1 gap-10 border-b border-white/12 py-14 sm:grid-cols-2 lg:grid-cols-12">
          {/* Col 1: News Desks */}
          <div className="lg:col-span-4">
            <div className="font-ui text-[11px] font-extrabold tracking-[0.24em] text-white/50 uppercase">
              NEWS DESKS
            </div>
            <ul className="font-ui mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-xs font-bold tracking-[0.16em] uppercase">
              {FOOTER_DESKS.map((desk) => (
                <li key={desk}>
                  <Link
                    href={`/${desk.toLowerCase()}`}
                    className="group inline-flex items-center gap-1.5 text-white/80 transition hover:text-[#ff4d52]"
                  >
                    <span>{desk}</span>
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 2: Publication & Trust */}
          <div className="lg:col-span-3">
            <div className="font-ui text-[11px] font-extrabold tracking-[0.24em] text-white/50 uppercase">
              PUBLICATION
            </div>
            <ul className="font-ui mt-5 space-y-3 text-xs font-bold tracking-[0.15em] uppercase">
              {TRUST_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/80 transition hover:text-[#ff4d52]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Newsroom Colophon */}
          <div className="lg:col-span-3">
            <div className="font-ui text-[11px] font-extrabold tracking-[0.24em] text-white/50 uppercase">
              NEWSROOM DESK
            </div>
            <div className="font-ui mt-5 space-y-3 text-xs text-white/75">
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
                  HEADQUARTERS
                </div>
                <div className="mt-0.5">New Delhi, India (IST)</div>
              </div>
              <div className="pt-1">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.2em] text-white/75 uppercase transition hover:border-[#d91e26] hover:text-white"
                >
                  <span>SEND A NEWS TIP</span>
                  <ArrowUpRight className="h-3 w-3 text-[#d91e26]" />
                </Link>
              </div>
            </div>
          </div>

          {/* Col 4: Scroll Top Control */}
          <div className="flex flex-col justify-between sm:items-start lg:col-span-2 lg:items-end">
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="group flex h-14 w-14 items-center justify-center rounded-full border border-white/25 text-white transition-all hover:border-[#d91e26] hover:bg-[#d91e26]"
            >
              <ArrowUp className="h-5 w-5 transition-transform group-hover:-translate-y-0.5" />
            </button>

            <div className="font-ui mt-6 text-[10px] font-bold tracking-[0.2em] text-white/45 uppercase lg:text-right">
              <div>28.6139° N</div>
              <div>77.2090° E</div>
            </div>
          </div>
        </div>

        {/* ================= 3. GIANT EDGE-TO-EDGE MASTHEAD WATERMARK ================= */}
        <div className="border-b border-white/10 py-8 text-center sm:py-10">
          <Link href="/" className="inline-block w-full">
            <span
              className="font-magazine block leading-[0.88] font-bold tracking-[0.02em] text-white/95 uppercase transition-colors hover:text-white"
              style={{ fontSize: "clamp(2.2rem, 7.6vw, 8.2rem)" }}
            >
              THE INDIAN NEWSPAPER
              <span className="text-[#d91e26]">.</span>
            </span>
          </Link>
        </div>

        {/* ================= 4. COPYRIGHT STRIP ================= */}
        <div className="font-ui flex flex-col items-center justify-between gap-3 pt-7 text-[11px] font-semibold tracking-[0.16em] text-white/50 uppercase sm:flex-row">
          <span>
            © {new Date().getFullYear()} THE INDIAN NEWSPAPER. ALL RIGHTS
            RESERVED.
          </span>
          <div className="flex items-center gap-5">
            <Link href="/sitemap.xml" className="transition hover:text-white">
              SITEMAP
            </Link>
            <span className="opacity-30">|</span>
            <Link
              href="/privacy-policy"
              className="transition hover:text-white"
            >
              PRIVACY
            </Link>
            <span className="opacity-30">|</span>
            <Link href="/terms" className="transition hover:text-white">
              TERMS
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}