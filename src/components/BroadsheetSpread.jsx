"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function BroadsheetSpread({ articles = [] }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".broadsheet-reveal",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  if (!articles.length) return null;

  const leadStory = articles[1] || articles[0];
  const wireStories = articles.slice(0, 6);
  const deskBriefs = [articles[2], articles[3]].filter(Boolean);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="broadsheet-heading"
      className="relative w-full border-b px-5 py-16 sm:px-10 sm:py-20 lg:px-14"
      style={{
        backgroundColor: "var(--paper-bg)",
        borderColor: "var(--hairline)",
      }}
    >
      {/* Top Print Section Folio Bar */}
      <div
        className="broadsheet-reveal mb-10 flex flex-wrap items-end justify-between gap-4 border-b pb-4"
        style={{ borderColor: "var(--hairline-strong)" }}
      >
        <div>
          <div
            className="text-[10px] font-bold tracking-[0.28em] uppercase"
            style={{ color: "var(--editorial-accent)" }}
          >
            SECTION I — FRONT PAGE
          </div>
          <h2
            id="broadsheet-heading"
            className="font-magazine mt-1.5 text-3xl leading-none font-semibold tracking-[0.04em] uppercase sm:text-4xl"
            style={{ color: "var(--ink-primary)" }}
          >
            THE DAILY BROADSHEET
          </h2>
        </div>

        <div
          className="text-[10px] font-semibold tracking-[0.22em] uppercase"
          style={{ color: "var(--ink-secondary)" }}
        >
          CURATED DISPATCHES • NEW DELHI DESK
        </div>
      </div>

      {/* 3-Column Asymmetric Print Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-0">
        {/* LEFT 3 COLS: THE DAILY WIRE (Pure Chronological Typography, Zero Photos) */}
        <div
          className="broadsheet-reveal lg:col-span-3 lg:border-r lg:pr-8"
          style={{ borderColor: "var(--hairline)" }}
        >
          <div
            className="mb-5 flex items-center justify-between border-b pb-2.5 text-[10px] font-extrabold tracking-[0.24em] uppercase"
            style={{
              borderColor: "var(--hairline)",
              color: "var(--ink-primary)",
            }}
          >
            <span>THE DAILY WIRE</span>
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: "var(--editorial-accent)" }}
            />
          </div>

          <div
            className="divide-y"
            style={{ borderColor: "var(--hairline)" }}
          >
            {wireStories.map((story) => (
              <article
                key={story.id}
                className="group py-4 first:pt-0 last:pb-0"
                style={{ borderColor: "var(--hairline)" }}
              >
                <Link
                  href={`/${story.category.toLowerCase()}/${story.slug}`}
                  className="block"
                >
                  <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.18em] uppercase">
                    <span style={{ color: "var(--editorial-accent)" }}>
                      {story.category}
                    </span>
                    <time style={{ color: "var(--ink-muted)" }}>
                      {story.wireTime || story.publishedAgo}
                    </time>
                  </div>

                  <h3
                    className="mt-2 font-english text-[13px] leading-snug font-bold uppercase transition-transform duration-300 group-hover:translate-x-1"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {story.title}
                  </h3>
                </Link>
              </article>
            ))}
          </div>
        </div>

        {/* CENTER 6 COLS: THE LEAD DISPATCH (Monumental Centerpiece) */}
        <article
          className="broadsheet-reveal lg:col-span-6 lg:border-r lg:px-10"
          style={{ borderColor: "var(--hairline)" }}
        >
          <Link
            href={`/${leadStory.category.toLowerCase()}/${leadStory.slug}`}
            className="group block"
          >
            {/* Sharp Edge-to-Edge Editorial Photograph */}
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/10">
              <img
                src={leadStory.imageUrl}
                alt={leadStory.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span
                className="absolute top-3 left-3 px-2.5 py-1 text-[9px] font-extrabold tracking-[0.24em] text-[#f2efe9] uppercase"
                style={{ backgroundColor: "rgba(11, 11, 10, 0.78)" }}
              >
                LEAD DISPATCH
              </span>
            </div>

            {/* Category & Meta */}
            <div
              className="mt-6 flex items-center gap-3 text-[10px] font-extrabold tracking-[0.24em] uppercase"
              style={{ color: "var(--ink-secondary)" }}
            >
              <span style={{ color: "var(--editorial-accent)" }}>
                {leadStory.category}
              </span>
              <span className="opacity-35">/</span>
              <span>{leadStory.publishedAgo}</span>
              <span className="opacity-35">/</span>
              <span>{leadStory.readTime}</span>
            </div>

            {/* Big Serif Headline */}
            <h3
              className="font-magazine mt-3 text-3xl leading-[1.08] font-semibold uppercase transition-opacity group-hover:opacity-80 sm:text-[40px]"
              style={{ color: "var(--ink-primary)" }}
            >
              {leadStory.title}
            </h3>

            {/* Tiro Devanagari Hindi Subline */}
            {leadStory.hindiSubline && (
              <p
                className="font-tiro mt-3 text-base sm:text-lg"
                style={{ color: "var(--ink-secondary)" }}
              >
                {leadStory.hindiSubline}
              </p>
            )}

            {/* Editorial Summary */}
            <p
              className="mt-4 text-sm leading-relaxed"
              style={{ color: "var(--ink-secondary)" }}
            >
              {leadStory.summary}
            </p>

            {/* Footer Attribution + Link */}
            <div
              className="mt-6 flex items-center justify-between border-t pt-4 text-[10px] font-extrabold tracking-[0.22em] uppercase"
              style={{ borderColor: "var(--hairline)" }}
            >
              <span style={{ color: "var(--ink-muted)" }}>
                BY{" "}
                <span style={{ color: "var(--ink-primary)" }}>
                  {leadStory.adminName}
                </span>
              </span>
              <span
                className="editorial-link gap-1.5"
                style={{ color: "var(--ink-primary)" }}
              >
                READ DISPATCH <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </article>

        {/* RIGHT 3 COLS: DESK BRIEFS (2 Stacked Sharp Stories) */}
        <div className="broadsheet-reveal lg:col-span-3 lg:pl-8">
          <div
            className="mb-5 border-b pb-2.5 text-[10px] font-extrabold tracking-[0.24em] uppercase"
            style={{
              borderColor: "var(--hairline)",
              color: "var(--ink-primary)",
            }}
          >
            DESK BRIEFS
          </div>

          <div
            className="divide-y"
            style={{ borderColor: "var(--hairline)" }}
          >
            {deskBriefs.map((story) => (
              <article
                key={story.id}
                className="group py-6 first:pt-0 last:pb-0"
                style={{ borderColor: "var(--hairline)" }}
              >
                <Link
                  href={`/${story.category.toLowerCase()}/${story.slug}`}
                  className="block"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-black/10">
                    <img
                      src={story.imageUrl}
                      alt={story.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[10px] font-bold tracking-[0.2em] uppercase">
                    <span style={{ color: "var(--editorial-accent)" }}>
                      {story.category}
                    </span>
                    <span style={{ color: "var(--ink-muted)" }}>
                      {story.readTime}
                    </span>
                  </div>

                  <h3
                    className="font-magazine mt-2 text-xl leading-[1.18] font-semibold uppercase transition-opacity group-hover:opacity-75"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {story.title}
                  </h3>

                  <p
                    className="mt-2 line-clamp-2 text-xs leading-relaxed"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    {story.summary}
                  </p>

                  <div
                    className="mt-3 text-[10px] font-bold tracking-[0.18em] uppercase"
                    style={{ color: "var(--ink-muted)" }}
                  >
                    {story.adminName} • {story.publishedAgo}
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}