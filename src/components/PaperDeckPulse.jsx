"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import { extractQuotedHighlight } from "@/lib/quoteExtractor";

gsap.registerPlugin(ScrollTrigger);

const DESK_LABELS = {
  LATEST: "LATEST",
  DAILY: "DAILY",
  POLITICS: "POLITICS",
  TECHNOLOGY: "TECH",
  WORLD: "WORLD",
  HEALTH: "HEALTH",
  ENTERTAINMENT: "ENTERTAINMENT",
};

function getDeskLabel(cat = "") {
  const key = String(cat).trim().toUpperCase();
  return DESK_LABELS[key] || key;
}

function cropImg(url, transform) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  return url.replace("/upload/", `/upload/${transform}/`);
}

export default function PaperDeckPulse({ articles = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  const sectionRef = useRef(null);
  const quoteStageRef = useRef(null);
  const isFirstRender = useRef(true);

  // Curate up to 4 stories for the synchronized Voice Stage + Chronological Timeline
  const chronicleStories = useMemo(() => {
    if (!articles.length) return [];
    return articles.slice(0, 4);
  }, [articles]);

  // Initial scroll entrance (runs once)
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".chronicle-in",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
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

  // Glitch-free text fade on story switch (no ctx.revert snap, no double flash)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (!quoteStageRef.current) return;

    const targets = quoteStageRef.current.querySelectorAll(".voice-swap");
    gsap.killTweensOf(targets);
    gsap.fromTo(
      targets,
      { y: 8, opacity: 0.25 },
      {
        y: 0,
        opacity: 1,
        duration: 0.36,
        stagger: 0.03,
        ease: "power2.out",
        overwrite: true,
      }
    );
  }, [activeIdx]);

  if (!chronicleStories.length) return null;

  const safeIdx = activeIdx % chronicleStories.length;
  const activeStory = chronicleStories[safeIdx];
  const { quote: activeQuote } = extractQuotedHighlight(
    activeStory.content,
    activeStory.summary
  );

  const handleSelect = (idx) => {
    if (idx === safeIdx) return;
    setActiveIdx(idx);
  };

  const timelineCols =
    chronicleStories.length === 1
      ? "grid-cols-1"
      : chronicleStories.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : chronicleStories.length === 3
          ? "grid-cols-1 md:grid-cols-3"
          : "grid-cols-1 md:grid-cols-2 lg:grid-cols-4";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="chronicle-heading"
      className="relative w-full border-t"
      style={{
        backgroundColor: "var(--paper-bg)",
        borderColor: "var(--hairline)",
        color: "var(--ink-primary)",
      }}
    >
      <div className="w-full px-5 py-16 sm:px-8 sm:py-22 lg:px-14 xl:px-16">
        {/* ================= 1. TOP ARCHITECTURAL HEADER ================= */}
        <div
          className="chronicle-in mb-12 flex flex-col justify-between gap-6 border-b pb-7 lg:flex-row lg:items-end"
          style={{ borderColor: "var(--hairline-strong)" }}
        >
          <div>
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 bg-[#d91e26]" />
              <span
                className="font-ui text-xs font-extrabold tracking-[0.24em] uppercase"
                style={{ color: "var(--brand-red)" }}
              >
                04 / VOICES & CHRONICLE
              </span>
              <span
                className="hidden h-[1px] w-16 sm:inline-block"
                style={{ backgroundColor: "var(--hairline)" }}
              />
            </div>

            <h2
              id="chronicle-heading"
              className="font-magazine mt-3 leading-[0.95] font-bold tracking-[-0.015em] uppercase"
              style={{ fontSize: "clamp(2.5rem, 4.6vw, 4.8rem)" }}
            >
              THE CHRONICLE<span style={{ color: "var(--brand-red)" }}>.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 lg:justify-end">
            <div className="font-ui text-[11px] font-bold tracking-[0.2em] uppercase">
              <span style={{ color: "var(--ink-muted)" }}>KEY STATEMENT</span>
              <span className="mx-3 text-[#d91e26]">
                {String(safeIdx + 1).padStart(2, "0")} /{" "}
                {String(chronicleStories.length).padStart(2, "0")}
              </span>
            </div>

            {chronicleStories.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx(
                      (prev) =>
                        (prev - 1 + chronicleStories.length) %
                        chronicleStories.length
                    )
                  }
                  aria-label="Previous statement"
                  className="flex h-11 w-11 items-center justify-center rounded-full border transition hover:border-[#d91e26] hover:bg-[#d91e26] hover:text-white"
                  style={{
                    borderColor: "var(--hairline-strong)",
                    color: "var(--ink-primary)",
                  }}
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((prev) => (prev + 1) % chronicleStories.length)
                  }
                  aria-label="Next statement"
                  className="flex h-11 w-11 items-center justify-center rounded-full border transition hover:border-[#d91e26] hover:bg-[#d91e26] hover:text-white"
                  style={{
                    borderColor: "var(--hairline-strong)",
                    color: "var(--ink-primary)",
                  }}
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ================= 2. LOCKED-HEIGHT VOICE & CINEMA STAGE (ZERO LAYOUT SHIFT) ================= */}
        <div className="chronicle-in relative overflow-hidden border border-white/15 bg-[#08080a] text-[#f5f2eb] shadow-[0_30px_75px_-22px_rgba(0,0,0,0.85)]">
          {/* Top Crimson Editorial Hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 left-0 z-20 h-[3px] bg-[#d91e26]"
          />
          <div className="paper-grain pointer-events-none absolute inset-0" />

          {/* Oversized Architectural Watermark Quote Mark */}
          <span
            aria-hidden="true"
            className="font-magazine pointer-events-none absolute -top-10 left-6 text-[180px] leading-none font-bold text-[#d91e26]/12 select-none sm:text-[240px]"
          >
            “
          </span>

          <div className="relative z-10 grid grid-cols-1 lg:h-[490px] lg:grid-cols-12">
            {/* LEFT 7 COLS: MASSIVE PULL-QUOTE + LINKED STORY CONTEXT */}
            <div
              ref={quoteStageRef}
              className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7 lg:h-full lg:border-r lg:border-white/12 lg:p-12 xl:p-14"
            >
              <div>
                <div className="voice-swap font-ui flex flex-wrap items-center gap-3 text-[10px] font-extrabold tracking-[0.22em] uppercase">
                  <span className="bg-[#d91e26] px-3 py-1 text-white">
                    {getDeskLabel(activeStory.category)}
                  </span>
                  <span className="text-white/60">
                    {activeStory.wireTime || activeStory.publishedAgo}
                  </span>
                  <span className="text-white/30">•</span>
                  <span className="inline-flex items-center gap-1.5 text-white/60">
                    <Clock className="h-3 w-3 text-[#d91e26]" />
                    {activeStory.readTime || "3 MIN READ"}
                  </span>
                </div>

                {/* Clamped Quote so height never shifts */}
                <blockquote
                  className="voice-swap font-tiro mt-6 line-clamp-3 border-l-[4px] border-[#d91e26] pl-5 leading-[1.35] text-white sm:pl-7"
                  style={{ fontSize: "clamp(1.35rem, 2.3vw, 2.15rem)" }}
                >
                  “{activeQuote || activeStory.summary}”
                </blockquote>

                {/* Linked Story Headline */}
                <div className="voice-swap mt-6 border-t border-white/12 pt-5">
                  <div className="font-ui text-[10px] font-bold tracking-[0.2em] text-white/45 uppercase">
                    FROM THE REPORT
                  </div>
                  <Link
                    href={`/${activeStory.category.toLowerCase()}/${activeStory.slug}`}
                    className="group mt-1.5 block"
                  >
                    <h3 className="font-magazine line-clamp-2 text-xl leading-snug font-bold text-white/95 transition-colors group-hover:text-[#ff4d52] sm:text-2xl">
                      {activeStory.title}
                    </h3>
                  </Link>
                </div>
              </div>

              {/* Footer Action Row */}
              <div className="voice-swap mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
                <div className="font-ui">
                  <div className="text-[10px] font-bold tracking-[0.18em] text-white/45 uppercase">
                    REPORTED BY
                  </div>
                  <div className="mt-0.5 text-xs font-extrabold tracking-[0.16em] text-white uppercase">
                    {activeStory.adminName}
                  </div>
                </div>

                <Link
                  href={`/${activeStory.category.toLowerCase()}/${activeStory.slug}`}
                  className="font-ui inline-flex items-center gap-2.5 bg-[#d91e26] px-6 py-3 text-[11px] font-extrabold tracking-[0.2em] text-white uppercase transition hover:bg-[#ef2b33]"
                >
                  <span>READ FULL CONTEXT</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* RIGHT 5 COLS: PRE-LOADED STACKED IMAGES WITH SILKY GPU CROSSFADE */}
            <div className="relative bg-[#050506] lg:col-span-5 lg:h-full">
              <Link
                href={`/${activeStory.category.toLowerCase()}/${activeStory.slug}`}
                className="group relative block h-[280px] w-full overflow-hidden lg:h-full"
              >
                {chronicleStories.map((story, idx) => {
                  const isVisible = idx === safeIdx;
                  return (
                    <img
                      key={`stage-img-${story.id}`}
                      src={cropImg(
                        story.imageUrl,
                        "c_fill,g_auto,f_auto,q_auto:best,w_1200,h_900"
                      )}
                      alt={story.title}
                      className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-500 ease-out will-change-[opacity,transform] ${
                        isVisible
                          ? "z-10 scale-100 opacity-100"
                          : "pointer-events-none z-0 scale-105 opacity-0"
                      }`}
                    />
                  );
                })}

                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#050506] via-transparent to-black/25" />

                {/* Floating Bottom-Left Frame Metadata */}
                <div className="font-ui absolute right-5 bottom-5 left-5 z-20 flex items-center justify-between border border-white/15 bg-[#08080a]/80 px-4 py-3 text-[10px] font-extrabold tracking-[0.2em] text-white uppercase backdrop-blur-md">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 bg-[#d91e26]" />
                    DISPATCH FRAME #{String(safeIdx + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[#ff4d52]">OPEN ↗</span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* ================= 3. CONNECTED HORIZONTAL NEWSROOM TIMELINE ================= */}
        <div className="chronicle-in mt-14">
          <div className="font-ui mb-7 flex items-center justify-between text-[11px] font-extrabold tracking-[0.22em] uppercase">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 bg-[#d91e26]" />
              <span>CHRONOLOGICAL NEWSROOM TIMELINE</span>
            </div>
            <span
              className="hidden sm:inline"
              style={{ color: "var(--ink-muted)" }}
            >
              HOVER OR CLICK ANY NODE TO SYNC STAGE
            </span>
          </div>

          <div className="relative">
            {/* Continuous Horizontal Track Line (Desktop) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[11px] right-0 left-0 hidden h-[1px] lg:block"
              style={{ backgroundColor: "var(--hairline-strong)" }}
            />

            <div className={`grid gap-7 ${timelineCols}`}>
              {chronicleStories.map((story, idx) => {
                const isSelected = idx === safeIdx;
                return (
                  <article
                    key={`timeline-${story.id}`}
                    onMouseEnter={() => handleSelect(idx)}
                    className="group relative flex flex-col"
                  >
                    {/* Timeline Node + Timestamp Row */}
                    <div className="mb-4 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleSelect(idx)}
                        aria-label={`Select timeline item ${idx + 1}`}
                        className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                          isSelected
                            ? "border-[#d91e26] bg-[#d91e26] shadow-[0_0_0_5px_rgba(217,30,38,0.22)]"
                            : "bg-[var(--paper-bg)] group-hover:border-[#d91e26]"
                        }`}
                        style={
                          !isSelected
                            ? { borderColor: "var(--hairline-strong)" }
                            : undefined
                        }
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSelected ? "bg-white" : "bg-[#d91e26]"
                          }`}
                        />
                      </button>

                      <span
                        className="font-ui text-[10px] font-extrabold tracking-[0.18em] uppercase transition-colors"
                        style={{
                          color: isSelected
                            ? "var(--brand-red)"
                            : "var(--ink-muted)",
                        }}
                      >
                        {story.wireTime || story.publishedAgo}
                      </span>
                    </div>

                    {/* Timeline Story Card */}
                    <Link
                      href={`/${story.category.toLowerCase()}/${story.slug}`}
                      className="flex flex-1 flex-col justify-between border transition-colors duration-300"
                      style={{
                        backgroundColor: "var(--paper-surface)",
                        borderColor: isSelected
                          ? "#d91e26"
                          : "var(--hairline)",
                      }}
                    >
                      <div>
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                          <img
                            src={cropImg(
                              story.imageUrl,
                              "c_fill,g_auto,f_auto,q_auto:good,w_640,h_360"
                            )}
                            alt={story.title}
                            loading="lazy"
                            className={`h-full w-full object-cover transition-[opacity,transform] duration-500 ${
                              isSelected
                                ? "scale-[1.03] opacity-100"
                                : "opacity-80 group-hover:scale-[1.03] group-hover:opacity-100"
                            }`}
                          />
                          <span
                            className={`font-ui absolute top-3 left-3 px-2.5 py-0.5 text-[9px] font-extrabold tracking-[0.18em] uppercase transition-colors ${
                              isSelected
                                ? "bg-[#d91e26] text-white"
                                : "bg-[#08080a]/85 text-white/85"
                            }`}
                          >
                            {getDeskLabel(story.category)}
                          </span>
                        </div>

                        <div className="p-5">
                          <h4 className="editorial-hover font-magazine line-clamp-2 text-lg leading-[1.22] font-bold sm:text-xl">
                            {story.title}
                          </h4>

                          {story.hindiSubline && (
                            <p
                              className="font-tiro mt-2 line-clamp-2 text-xs leading-relaxed sm:text-sm"
                              style={{ color: "var(--ink-secondary)" }}
                            >
                              {story.hindiSubline}
                            </p>
                          )}
                        </div>
                      </div>

                      <div
                        className="font-ui flex items-center justify-between border-t px-5 py-3 text-[10px] font-bold tracking-[0.16em] uppercase"
                        style={{
                          borderColor: "var(--hairline)",
                          color: "var(--ink-muted)",
                        }}
                      >
                        <span>{story.readTime || "3 MIN READ"}</span>
                        <span
                          className="inline-flex items-center gap-1 font-extrabold transition-colors"
                          style={{
                            color: isSelected
                              ? "var(--brand-red)"
                              : "var(--ink-primary)",
                          }}
                        >
                          READ <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}