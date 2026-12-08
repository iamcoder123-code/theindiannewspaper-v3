"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Clock, Layers } from "lucide-react";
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

export default function MagazineSpineShelf({ articles = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const sectionRef = useRef(null);
  const previewImgRef = useRef(null);
  const previewCopyRef = useRef(null);

  // Use up to 6 stories for the interactive dossier list
  const dossierStories = useMemo(() => articles.slice(0, 6), [articles]);

  // Bottom quick strip: rotate order if fewer stories exist so section stays rich & balanced
  const bottomHighlights = useMemo(() => {
    if (articles.length >= 7) return articles.slice(4, 7);
    if (articles.length >= 3) return [...articles].reverse().slice(0, 3);
    return articles;
  }, [articles]);

  // Initial scroll entrance animation
  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".deepdive-enter",
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.78,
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

  // Buttery GSAP preview transition whenever hovered story changes
  useEffect(() => {
    if (!dossierStories.length) return;

    const ctx = gsap.context(() => {
      if (previewImgRef.current) {
        gsap.fromTo(
          previewImgRef.current,
          { scale: 1.07, opacity: 0.45 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.6,
            ease: "power3.out",
            overwrite: "auto",
          }
        );
      }

      if (previewCopyRef.current) {
        gsap.fromTo(
          previewCopyRef.current.querySelectorAll(".preview-stagger"),
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.05,
            ease: "power2.out",
            overwrite: "auto",
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeIdx, dossierStories.length]);

  if (!dossierStories.length) return null;

  const safeIdx = activeIdx % dossierStories.length;
  const activeStory = dossierStories[safeIdx];
  const { quote: activeQuote, isQuoted: hasQuote } = extractQuotedHighlight(
    activeStory.content,
    activeStory.summary
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="deep-dive-heading"
      className="relative w-full border-t"
      style={{
        backgroundColor: "var(--paper-bg)",
        borderColor: "var(--hairline)",
        color: "var(--ink-primary)",
      }}
    >
      <div className="w-full px-5 py-16 sm:px-8 sm:py-22 lg:px-14 xl:px-16">
        {/* ================= 1. TOP ARCHITECTURAL HEADER BAR ================= */}
        <div
          className="deepdive-enter mb-12 flex flex-col justify-between gap-6 border-b pb-7 lg:flex-row lg:items-end"
          style={{ borderColor: "var(--hairline-strong)" }}
        >
          <div>
            <div className="flex items-center gap-3">
              <span className="h-2.5 w-2.5 bg-[#d91e26]" />
              <span
                className="font-ui text-xs font-extrabold tracking-[0.24em] uppercase"
                style={{ color: "var(--brand-red)" }}
              >
                03 / IN-DEPTH ARCHIVE
              </span>
              <span
                className="hidden h-[1px] w-16 sm:inline-block"
                style={{ backgroundColor: "var(--hairline)" }}
              />
            </div>

            <h2
              id="deep-dive-heading"
              className="font-magazine mt-3 leading-[0.95] font-bold tracking-[-0.015em] uppercase"
              style={{ fontSize: "clamp(2.6rem, 4.6vw, 4.8rem)" }}
            >
              THE DEEP DIVE<span style={{ color: "var(--brand-red)" }}>.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 lg:justify-end">
            <div className="font-ui hidden text-right md:block">
              <div
                className="text-[10px] font-bold tracking-[0.2em] uppercase"
                style={{ color: "var(--ink-muted)" }}
              >
                INTERACTIVE INDEX
              </div>
              <div className="mt-1 text-xs font-semibold tracking-[0.14em] uppercase">
                HOVER ANY HEADLINE TO PREVIEW
              </div>
            </div>

            <Link
              href="/latest"
              className="font-ui inline-flex items-center gap-2.5 border px-5 py-3 text-[11px] font-extrabold tracking-[0.18em] uppercase transition hover:border-[#d91e26] hover:bg-[#d91e26] hover:text-white"
              style={{ borderColor: "var(--hairline-strong)" }}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>FULL ARCHIVE</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* ================= 2. MAIN SPLIT STAGE: INTERACTIVE INDEX LEFT + LIVE CINEMA MONITOR RIGHT ================= */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch xl:gap-14">
          {/* ---------- LEFT 7 COLS: HIGH-CRAFT INTERACTIVE DOSSIER ROWS ---------- */}
          <div className="deepdive-enter flex flex-col justify-between lg:col-span-7">
            <div
              className="divide-y border-t border-b"
              style={{ borderColor: "var(--hairline)" }}
            >
              {dossierStories.map((story, idx) => {
                const isSelected = idx === safeIdx;
                return (
                  <article
                    key={story.id}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onFocus={() => setActiveIdx(idx)}
                    className={`group relative transition-colors duration-300 ${
                      isSelected ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"
                    }`}
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    {/* Active Crimson Vertical Accent Bar */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-0 bottom-0 left-0 w-[4px] bg-[#d91e26] transition-transform duration-300 origin-top ${
                        isSelected ? "scale-y-100" : "scale-y-0"
                      }`}
                    />

                    <Link
                      href={`/${story.category.toLowerCase()}/${story.slug}`}
                      className="flex flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-6"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-6">
                        {/* Oversized Issue Number */}
                        <span
                          className="font-magazine shrink-0 text-3xl leading-none font-bold transition-colors sm:text-4xl"
                          style={{
                            color: isSelected
                              ? "var(--brand-red)"
                              : "var(--ink-muted)",
                          }}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>

                        {/* Story Meta + Headline + Expandable Subline */}
                        <div className="min-w-0 flex-1">
                          <div className="font-ui flex flex-wrap items-center gap-2.5 text-[10px] font-extrabold tracking-[0.18em] uppercase">
                            <span
                              style={{
                                color: isSelected
                                  ? "var(--brand-red)"
                                  : "var(--ink-muted)",
                              }}
                            >
                              {getDeskLabel(story.category)}
                            </span>
                            <span style={{ color: "var(--ink-muted)" }}>•</span>
                            <span style={{ color: "var(--ink-muted)" }}>
                              {story.readTime || "3 MIN READ"}
                            </span>
                            <span
                              className="hidden sm:inline"
                              style={{ color: "var(--ink-muted)" }}
                            >
                              • {story.publishedAgo}
                            </span>
                          </div>

                          <h3
                            className={`font-magazine mt-1.5 text-xl leading-[1.2] font-bold transition-transform duration-300 sm:text-2xl ${
                              isSelected ? "translate-x-1" : ""
                            }`}
                            style={{ color: "var(--ink-primary)" }}
                          >
                            {story.title}
                          </h3>

                          {/* Smooth Subline Preview */}
                          <p
                            className={`font-tiro mt-1.5 line-clamp-1 text-sm transition-opacity duration-300 ${
                              isSelected ? "opacity-95" : "opacity-60"
                            }`}
                            style={{ color: "var(--ink-secondary)" }}
                          >
                            {story.hindiSubline || story.summary}
                          </p>
                        </div>
                      </div>

                      {/* Right Side: Mini Thumbnail (Mobile/Compact) + Circular Action Arrow */}
                      <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                        <div className="h-14 w-24 overflow-hidden border border-white/10 bg-black lg:hidden">
                          <img
                            src={cropImg(
                              story.imageUrl,
                              "c_fill,g_auto,f_auto,q_auto,w_280,h_160"
                            )}
                            alt={story.title}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 ${
                            isSelected
                              ? "border-[#d91e26] bg-[#d91e26] text-white"
                              : "opacity-60 group-hover:opacity-100"
                          }`}
                          style={
                            !isSelected
                              ? { borderColor: "var(--hairline-strong)" }
                              : undefined
                          }
                        >
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>

            {/* Editorial Metadata Bar Below List */}
            <div
              className="font-ui mt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] font-bold tracking-[0.18em] uppercase"
              style={{ color: "var(--ink-muted)" }}
            >
              <span>
                SHOWING {String(dossierStories.length).padStart(2, "0")} CURATED
                DISPATCHES
              </span>
              <span style={{ color: "var(--ink-primary)" }}>
                ACTIVE SELECTION:{" "}
                <span style={{ color: "var(--brand-red)" }}>
                  #{String(safeIdx + 1).padStart(2, "0")}
                </span>
              </span>
            </div>
          </div>

          {/* ---------- RIGHT 5 COLS: LIVE OBSIDIAN CINEMA PREVIEW MONITOR ---------- */}
          <aside className="deepdive-enter flex lg:col-span-5">
            <div className="relative flex w-full flex-col justify-between overflow-hidden border border-white/15 bg-[#0a0a0c] text-[#f5f2eb] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)]">
              {/* Top Monitor Status Strip */}
              <div className="font-ui flex items-center justify-between border-b border-white/12 px-6 py-4 text-[10px] font-extrabold tracking-[0.22em] uppercase">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#d91e26]" />
                  <span className="text-white/90">
                    DOSSIER {String(safeIdx + 1).padStart(2, "0")} /{" "}
                    {String(dossierStories.length).padStart(2, "0")}
                  </span>
                </div>
                <span className="bg-[#d91e26] px-3 py-1 text-white">
                  {getDeskLabel(activeStory.category)}
                </span>
              </div>

              {/* Crisp 16:9 Live Preview Photo */}
              <Link
                href={`/${activeStory.category.toLowerCase()}/${activeStory.slug}`}
                className="group relative block aspect-[16/10] w-full overflow-hidden border-b border-white/12 bg-black"
              >
                <img
                  ref={previewImgRef}
                  key={activeStory.id}
                  src={cropImg(
                    activeStory.imageUrl,
                    "c_fill,g_auto,f_auto,q_auto:best,w_1200,h_750"
                  )}
                  alt={activeStory.title}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] will-change-transform"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-transparent to-black/20" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-1 w-24 bg-[#d91e26]"
                />
              </Link>

              {/* Dynamic Story Brief & Quote */}
              <div
                ref={previewCopyRef}
                className="flex flex-1 flex-col justify-between p-6 sm:p-8"
              >
                <div>
                  <div className="preview-stagger font-ui flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase">
                    <Clock className="h-3.5 w-3.5 text-[#d91e26]" />
                    <span>{activeStory.readTime || "3 MIN READ"}</span>
                    <span>•</span>
                    <span>BY {activeStory.adminName}</span>
                  </div>

                  <Link
                    href={`/${activeStory.category.toLowerCase()}/${activeStory.slug}`}
                    className="preview-stagger group mt-3.5 block"
                  >
                    <h3 className="font-magazine text-2xl leading-[1.16] font-bold text-white transition-colors group-hover:text-[#ff4d52] sm:text-3xl">
                      {activeStory.title}
                    </h3>
                  </Link>

                  {activeStory.hindiSubline && (
                    <p className="preview-stagger font-tiro mt-3 text-base leading-relaxed text-white/85">
                      {activeStory.hindiSubline}
                    </p>
                  )}

                  {hasQuote && activeQuote ? (
                    <blockquote className="preview-stagger font-tiro mt-5 border-l-2 border-[#d91e26] bg-white/[0.04] py-3 pr-4 pl-4 text-sm leading-relaxed text-white/90 italic">
                      “{activeQuote}”
                    </blockquote>
                  ) : (
                    <p className="preview-stagger font-tiro mt-4 line-clamp-3 text-sm leading-relaxed text-white/70">
                      {activeStory.summary}
                    </p>
                  )}
                </div>

                {/* Direct CTA Footer */}
                <div className="preview-stagger mt-7 flex items-center justify-between border-t border-white/12 pt-5">
                  <span className="font-ui text-[10px] font-bold tracking-[0.18em] text-white/50 uppercase">
                    {activeStory.publishedAgo}
                  </span>

                  <Link
                    href={`/${activeStory.category.toLowerCase()}/${activeStory.slug}`}
                    className="font-ui inline-flex items-center gap-2 bg-[#d91e26] px-5 py-3 text-[11px] font-extrabold tracking-[0.18em] text-white uppercase transition hover:bg-[#ef2b33]"
                  >
                    <span>READ FULL REPORT</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* ================= 3. BOTTOM HIGH-DENSITY 3-COLUMN WIRE STRIP ================= */}
        {bottomHighlights.length > 0 && (
          <div
            className="deepdive-enter mt-14 border-t pt-10"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div className="font-ui mb-6 flex items-center justify-between text-[11px] font-extrabold tracking-[0.22em] uppercase">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 bg-[#d91e26]" />
                <span>MORE FROM THE NEWSROOM</span>
              </div>
              <Link
                href="/latest"
                className="inline-flex items-center gap-1.5 transition hover:text-[#d91e26]"
                style={{ color: "var(--ink-secondary)" }}
              >
                <span>BROWSE ALL</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {bottomHighlights.map((item) => (
                <article
                  key={`wire-${item.id}`}
                  className="group border p-4 transition-all duration-300 hover:border-[#d91e26]"
                  style={{
                    backgroundColor: "var(--paper-surface)",
                    borderColor: "var(--hairline)",
                  }}
                >
                  <Link
                    href={`/${item.category.toLowerCase()}/${item.slug}`}
                    className="flex items-center gap-4"
                  >
                    <div className="h-20 w-28 shrink-0 overflow-hidden bg-black">
                      <img
                        src={cropImg(
                          item.imageUrl,
                          "c_fill,g_auto,f_auto,q_auto:good,w_320,h_220"
                        )}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="font-ui flex items-center gap-2 text-[10px] font-extrabold tracking-[0.16em] uppercase">
                        <span style={{ color: "var(--brand-red)" }}>
                          {getDeskLabel(item.category)}
                        </span>
                        <span style={{ color: "var(--ink-muted)" }}>•</span>
                        <span style={{ color: "var(--ink-muted)" }}>
                          {item.readTime || "3 MIN READ"}
                        </span>
                      </div>

                      <h4 className="editorial-hover font-magazine mt-1.5 line-clamp-2 text-lg leading-snug font-bold">
                        {item.title}
                      </h4>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}