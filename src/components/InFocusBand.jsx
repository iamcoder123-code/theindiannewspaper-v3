"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { extractQuotedHighlight } from "@/lib/quoteExtractor";

gsap.registerPlugin(ScrollTrigger);

export default function InFocusBand({ article }) {
  const bandRef = useRef(null);
  const photoRef = useRef(null);

  const { quote } = useMemo(
    () => extractQuotedHighlight(article?.content, article?.summary),
    [article]
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Subtle editorial scroll parallax on right photograph
      if (photoRef.current) {
        gsap.fromTo(
          photoRef.current,
          { yPercent: -6, scale: 1.12 },
          {
            yPercent: 6,
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: bandRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      gsap.fromTo(
        ".infocus-fade",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: bandRef.current,
            start: "top 78%",
            once: true,
          },
        }
      );
    }, bandRef);

    return () => ctx.revert();
  }, []);

  if (!article) return null;

  return (
    <section
      ref={bandRef}
      aria-labelledby="infocus-heading"
      className="relative w-full overflow-hidden border-b px-5 py-20 sm:px-10 sm:py-24 lg:px-14"
      style={{
        backgroundColor: "var(--paper-surface)",
        borderColor: "var(--hairline)",
      }}
    >
      {/* Archival Matte Grain Overlay */}
      <div className="paper-grain pointer-events-none absolute inset-0" />

      <div className="relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* LEFT 6 COLS: MONUMENTAL PULL-QUOTE & ESSAY LEAD */}
        <div className="lg:col-span-6">
          <div className="infocus-fade flex items-center gap-3 text-[10px] font-extrabold tracking-[0.28em] uppercase">
            <span
              className="inline-block h-[1px] w-8"
              style={{ backgroundColor: "var(--editorial-accent)" }}
            />
            <span style={{ color: "var(--editorial-accent)" }}>
              SECTION II — IN FOCUS / DEEP DIVE
            </span>
          </div>

          {/* Monumental Italic Serif Quote (from Admin " " quotes) */}
          <blockquote
            className="infocus-fade font-magazine mt-7 text-[28px] leading-[1.24] font-normal italic sm:text-[38px] xl:text-[44px]"
            style={{ color: "var(--ink-primary)" }}
          >
            “{quote}”
          </blockquote>

          <div
            className="infocus-fade mt-8 border-t pt-6"
            style={{ borderColor: "var(--hairline-strong)" }}
          >
            <div
              className="text-[10px] font-bold tracking-[0.24em] uppercase"
              style={{ color: "var(--ink-muted)" }}
            >
              {article.category} • {article.readTime} • BY {article.adminName}
            </div>

            <h2
              id="infocus-heading"
              className="mt-2.5 font-english text-base leading-snug font-extrabold tracking-[0.04em] uppercase sm:text-lg"
              style={{ color: "var(--ink-primary)" }}
            >
              {article.title}
            </h2>

            {article.hindiSubline && (
              <p
                className="font-tiro mt-2 text-sm sm:text-base"
                style={{ color: "var(--ink-secondary)" }}
              >
                {article.hindiSubline}
              </p>
            )}

            <div className="mt-7">
              <Link
                href={`/${article.category.toLowerCase()}/${article.slug}`}
                className="editorial-link gap-2 text-xs font-extrabold tracking-[0.24em] uppercase"
                style={{ color: "var(--ink-primary)" }}
              >
                <span>READ FULL ESSAY</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* RIGHT 6 COLS: ARCHITECTURAL FRAMED PARALLAX PHOTOGRAPH */}
        <div className="infocus-fade lg:col-span-6">
          <Link
            href={`/${article.category.toLowerCase()}/${article.slug}`}
            className="group relative block p-3 sm:p-4"
            style={{ border: "1px solid var(--hairline-strong)" }}
          >
            {/* Delicate Print Registration Corner Marks */}
            <span
              className="pointer-events-none absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2"
              style={{ borderColor: "var(--editorial-accent)" }}
            />
            <span
              className="pointer-events-none absolute -right-px -bottom-px h-4 w-4 border-r-2 border-b-2"
              style={{ borderColor: "var(--editorial-accent)" }}
            />

            <div className="relative aspect-[4/3] w-full overflow-hidden bg-black/15">
              <img
                ref={photoRef}
                src={article.imageUrl}
                alt={article.title}
                loading="lazy"
                className="h-full w-full object-cover will-change-transform"
              />
            </div>

            <div
              className="mt-3 flex items-center justify-between text-[10px] font-semibold tracking-[0.22em] uppercase"
              style={{ color: "var(--ink-muted)" }}
            >
              <span>FIG. 01 — EDITORIAL FEATURE</span>
              <span>{article.publishedAgo}</span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}