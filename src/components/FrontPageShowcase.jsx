"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import { CATEGORIES } from "@/data/sampleNews";
import { extractQuotedHighlight } from "@/lib/quoteExtractor";

gsap.registerPlugin(ScrollTrigger);

const DESK_LIST = CATEGORIES.filter((c) => c !== "HOME" && c !== "LATEST");

const DESK_LABELS = {
  ALL: "ALL STORIES",
  LATEST: "LATEST",
  DAILY: "DAILY",
  POLITICS: "POLITICS",
  TECHNOLOGY: "TECHNOLOGY",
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

export default function FrontPageShowcase({ articles = [] }) {
  const [activeDesk, setActiveDesk] = useState("ALL");
  const [expandedIdx, setExpandedIdx] = useState(0);

  const sectionRef = useRef(null);
  const rightStageRef = useRef(null);

  // Live story count per category
  const deskCounts = useMemo(() => {
    const counts = { ALL: articles.length };
    DESK_LIST.forEach((d) => {
      counts[d] = articles.filter(
        (a) => a.category?.toUpperCase() === d
      ).length;
    });
    return counts;
  }, [articles]);

  const filteredStories = useMemo(() => {
    if (activeDesk === "ALL") return articles;
    const matched = articles.filter(
      (a) => a.category?.toUpperCase() === activeDesk
    );
    return matched.length > 0 ? matched : articles;
  }, [articles, activeDesk]);

  // Initial scroll entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".editorial-band-in",
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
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

  // Smooth GSAP refresh when switching desk filter
  useEffect(() => {
    if (!rightStageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".stage-swap",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "power3.out",
        }
      );
    }, rightStageRef);

    return () => ctx.revert();
  }, [activeDesk]);

  if (!articles.length) return null;

  const leadStory = filteredStories[0];
  const pairStories = filteredStories.slice(1, 3);
  const wireStories = filteredStories.slice(3, 7);
  const accordionStories = articles.slice(0, 4);

  const { quote: leadQuote, isQuoted: leadHasQuote } = extractQuotedHighlight(
    leadStory.content,
    leadStory.summary
  );

  return (
    <section
      ref={sectionRef}
      className="relative w-full"
      style={{
        backgroundColor: "var(--paper-bg)",
        color: "var(--ink-primary)",
      }}
    >
      {/* ================= BAND 01: GIANT LEFT ENGLISH TYPOGRAPHY + RIGHT CINEMA SHOWCASE ================= */}
      <div
        className="w-full border-b px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24 xl:px-16"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 xl:gap-16">
          {/* ---------- LEFT 4 COLS: MASSIVE DISPLAY TYPOGRAPHY & INTERACTIVE DESK RAIL ---------- */}
          <aside className="editorial-band-in flex flex-col justify-between lg:sticky lg:top-10 lg:col-span-4 lg:self-start">
            <div>
              {/* Section Number & Crimson Accent Bar */}
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 bg-[#d91e26]" />
                <span
                  className="font-ui text-xs font-extrabold tracking-[0.24em] uppercase"
                  style={{ color: "var(--brand-red)" }}
                >
                  01 / EDITORIAL SELECTION
                </span>
                <span
                  className="h-[1px] flex-1"
                  style={{ backgroundColor: "var(--hairline)" }}
                />
              </div>

              {/* Giant Bold Stacked Display Typography (Haced Font) */}
              <h2
                className="font-magazine mt-6 leading-[0.95] font-bold tracking-[-0.015em] uppercase"
                style={{ fontSize: "clamp(3.1rem, 5.2vw, 5.6rem)" }}
              >
                <span className="block">THE</span>
                <span className="block">EDITORIAL</span>
                <span className="block">
                  DESK<span style={{ color: "var(--brand-red)" }}>.</span>
                </span>
              </h2>

              <p
                className="font-ui mt-5 max-w-md text-sm leading-relaxed sm:text-base"
                style={{ color: "var(--ink-secondary)" }}
              >
                Ground-level reporting, fact-checked dispatches, and sharp
                editorial coverage across India, politics, tech, and culture.
              </p>

              {/* Interactive Category Filter Matrix */}
              <div
                className="mt-10 border-t"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <div className="font-ui flex items-center justify-between py-3 text-[11px] font-bold tracking-[0.2em] uppercase">
                  <span style={{ color: "var(--ink-muted)" }}>SELECT DESK</span>
                  <span style={{ color: "var(--ink-muted)" }}>
                    {String(filteredStories.length).padStart(2, "0")} STORIES
                  </span>
                </div>

                <div
                  className="divide-y border-t border-b"
                  style={{ borderColor: "var(--hairline)" }}
                >
                  {["ALL", ...DESK_LIST].map((desk) => {
                    const isSelected = activeDesk === desk;
                    const count = deskCounts[desk] || 0;
                    const isEmpty = desk !== "ALL" && count === 0;

                    return (
                      <button
                        key={desk}
                        type="button"
                        onClick={() => {
                          if (!isEmpty) setActiveDesk(desk);
                        }}
                        disabled={isEmpty}
                        className={`group relative flex w-full items-center justify-between py-3.5 text-left transition-all ${
                          isEmpty
                            ? "cursor-not-allowed opacity-35"
                            : "cursor-pointer"
                        }`}
                        style={{ borderColor: "var(--hairline)" }}
                      >
                        {/* Active Crimson Left Marker */}
                        <span
                          className={`absolute top-0 bottom-0 left-0 w-[3px] bg-[#d91e26] transition-transform duration-300 ${
                            isSelected ? "scale-y-100" : "scale-y-0"
                          }`}
                        />

                        <div
                          className={`flex items-center gap-3 transition-transform duration-300 ${
                            isSelected
                              ? "translate-x-3.5"
                              : "group-hover:translate-x-2"
                          }`}
                        >
                          <span
                            className={`font-ui text-xs tracking-[0.18em] uppercase sm:text-sm ${
                              isSelected ? "font-extrabold" : "font-semibold"
                            }`}
                            style={{
                              color: isSelected
                                ? "var(--ink-primary)"
                                : "var(--ink-secondary)",
                            }}
                          >
                            {getDeskLabel(desk)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className="font-ui text-[11px] font-bold tracking-[0.14em]"
                            style={{
                              color: isSelected
                                ? "var(--brand-red)"
                                : "var(--ink-muted)",
                            }}
                          >
                            {String(count).padStart(2, "0")}
                          </span>
                          <ArrowRight
                            className={`h-4 w-4 transition-all duration-300 ${
                              isSelected
                                ? "translate-x-0 text-[#d91e26] opacity-100"
                                : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Archive Link */}
            <div className="mt-8 flex items-center justify-between">
              <Link
                href={
                  activeDesk === "ALL"
                    ? "/latest"
                    : `/${activeDesk.toLowerCase()}`
                }
                className="font-ui group inline-flex items-center gap-3 bg-[#d91e26] px-6 py-3.5 text-xs font-extrabold tracking-[0.18em] text-white uppercase transition hover:bg-[#ef2b33]"
              >
                <span>
                  {activeDesk === "ALL"
                    ? "EXPLORE FULL ARCHIVE"
                    : `ALL ${getDeskLabel(activeDesk)} STORIES`}
                </span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </aside>

          {/* ---------- RIGHT 8 COLS: CINEMATIC FEATURE STAGE + STAGGERED VISUAL GRID ---------- */}
          <div
            ref={rightStageRef}
            className="editorial-band-in flex flex-col gap-8 lg:col-span-8"
          >
            {/* 1. HEROIC UNCUT 16:9 CINEMA FEATURE CARD */}
            <article className="stage-swap group relative overflow-hidden border border-white/12 bg-[#0a0a0c] text-[#f5f2eb] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)]">
              <Link
                href={`/${leadStory.category.toLowerCase()}/${leadStory.slug}`}
                className="block"
              >
                {/* Crisp Uncut 16:9 Cinema Frame */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                  <img
                    src={cropImg(
                      leadStory.imageUrl,
                      "c_fill,g_auto,f_auto,q_auto:best,w_1600,h_900"
                    )}
                    alt={leadStory.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  {/* Subtle Directional Cinema Gradient */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-[#0a0a0c]/30 to-black/25" />

                  {/* Top Row: Crimson Category Tag + Giant Index */}
                  <div className="absolute top-5 right-5 left-5 flex items-start justify-between sm:top-7 sm:right-7 sm:left-7">
                    <span className="font-ui inline-flex items-center gap-2 bg-[#d91e26] px-4 py-1.5 text-[11px] font-extrabold tracking-[0.18em] text-white uppercase shadow-lg sm:text-xs">
                      <span>IN FOCUS</span>
                      <span className="opacity-60">•</span>
                      <span>{getDeskLabel(leadStory.category)}</span>
                    </span>

                    <span className="font-magazine text-4xl leading-none font-bold text-white/30 sm:text-6xl">
                      01
                    </span>
                  </div>

                  {/* Bottom Floating Headline Over Clean Dark Fade */}
                  <div className="absolute right-5 bottom-5 left-5 sm:right-8 sm:bottom-7 sm:left-8">
                    <h3 className="font-magazine max-w-4xl text-2xl leading-[1.14] font-bold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.8)] sm:text-4xl xl:text-[42px]">
                      {leadStory.title}
                    </h3>
                  </div>
                </div>

                {/* Editorial Footer Strip Below Cinema Frame */}
                <div className="grid grid-cols-1 items-center gap-5 border-t border-white/10 bg-[#101012] p-6 sm:p-8 md:grid-cols-12">
                  <div className="md:col-span-8">
                    {leadStory.hindiSubline && (
                      <p className="font-tiro text-base leading-relaxed text-white/90 sm:text-lg">
                        {leadStory.hindiSubline}
                      </p>
                    )}

                    {leadHasQuote && leadQuote ? (
                      <p className="font-tiro mt-2.5 border-l-2 border-[#d91e26] pl-3.5 text-sm text-white/75 italic">
                        “{leadQuote}”
                      </p>
                    ) : (
                      <p className="font-tiro mt-2 line-clamp-2 text-sm leading-relaxed text-white/70">
                        {leadStory.summary}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4 md:col-span-4 md:flex-col md:items-end">
                    <div className="font-ui flex items-center gap-2 text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase">
                      <Clock className="h-3.5 w-3.5 text-[#d91e26]" />
                      <span>{leadStory.readTime || "3 MIN READ"}</span>
                    </div>

                    <span className="font-ui inline-flex items-center gap-2 border border-white/25 px-5 py-2.5 text-[11px] font-extrabold tracking-[0.18em] text-white uppercase transition group-hover:border-[#d91e26] group-hover:bg-[#d91e26]">
                      <span>READ REPORT</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </article>

            {/* 2. TWO-COLUMN CRISP 16:9 VISUAL DISPATCH CARDS */}
            {pairStories.length > 0 && (
              <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
                {pairStories.map((story, idx) => (
                  <article
                    key={story.id}
                    className="stage-swap group flex flex-col justify-between overflow-hidden border transition-all duration-300 hover:-translate-y-1 hover:border-[#d91e26]"
                    style={{
                      backgroundColor: "var(--paper-surface)",
                      borderColor: "var(--hairline)",
                    }}
                  >
                    <Link
                      href={`/${story.category.toLowerCase()}/${story.slug}`}
                      className="flex h-full flex-col justify-between"
                    >
                      <div>
                        {/* Uncut 16:9 Image */}
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                          <img
                            src={cropImg(
                              story.imageUrl,
                              "c_fill,g_auto,f_auto,q_auto:good,w_960,h_540"
                            )}
                            alt={story.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                          />
                          <span className="font-ui absolute top-3.5 left-3.5 bg-[#0b0b0c]/90 px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-white uppercase">
                            {getDeskLabel(story.category)}
                          </span>
                          <span className="font-magazine absolute right-3.5 bottom-2.5 text-3xl leading-none font-bold text-white/45 drop-shadow">
                            {String(idx + 2).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="p-6">
                          <h3 className="editorial-hover font-magazine line-clamp-2 text-2xl leading-[1.2] font-bold">
                            {story.title}
                          </h3>

                          {story.hindiSubline && (
                            <p
                              className="font-tiro mt-2.5 line-clamp-2 text-sm leading-relaxed"
                              style={{ color: "var(--ink-secondary)" }}
                            >
                              {story.hindiSubline}
                            </p>
                          )}
                        </div>
                      </div>

                      <div
                        className="flex items-center justify-between border-t px-6 py-4"
                        style={{ borderColor: "var(--hairline)" }}
                      >
                        <span
                          className="font-ui text-[11px] font-bold tracking-[0.16em] uppercase"
                          style={{ color: "var(--ink-muted)" }}
                        >
                          {story.readTime || "3 MIN READ"}
                        </span>

                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 group-hover:border-[#d91e26] group-hover:bg-[#d91e26] group-hover:text-white"
                          style={{ borderColor: "var(--hairline-strong)" }}
                        >
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            )}

            {/* 3. SLEEK EDITORIAL WIRE STRIPS (STORIES 4+) */}
            {wireStories.length > 0 && (
              <div
                className="stage-swap divide-y border-t border-b"
                style={{ borderColor: "var(--hairline)" }}
              >
                {wireStories.map((story, idx) => (
                  <article
                    key={story.id}
                    className="group relative py-5 transition-colors"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    <Link
                      href={`/${story.category.toLowerCase()}/${story.slug}`}
                      className="flex flex-col items-start gap-5 sm:flex-row sm:items-center"
                    >
                      {/* Index */}
                      <span
                        className="font-ui hidden w-8 shrink-0 text-xs font-bold tracking-[0.2em] sm:inline-block"
                        style={{ color: "var(--brand-red)" }}
                      >
                        {String(idx + 4).padStart(2, "0")}
                      </span>

                      {/* Crisp 16:9 Mini Thumbnail */}
                      <div className="aspect-[16/9] w-full shrink-0 overflow-hidden bg-black sm:w-40">
                        <img
                          src={cropImg(
                            story.imageUrl,
                            "c_fill,g_auto,f_auto,q_auto:good,w_480,h_270"
                          )}
                          alt={story.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      {/* Headline + Subline */}
                      <div className="min-w-0 flex-1">
                        <div className="font-ui flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] uppercase">
                          <span style={{ color: "var(--brand-red)" }}>
                            {getDeskLabel(story.category)}
                          </span>
                          <span style={{ color: "var(--ink-muted)" }}>•</span>
                          <span style={{ color: "var(--ink-muted)" }}>
                            {story.readTime || "3 MIN READ"}
                          </span>
                        </div>

                        <h4 className="editorial-hover font-magazine mt-1 line-clamp-2 text-xl leading-snug font-bold">
                          {story.title}
                        </h4>

                        {story.hindiSubline && (
                          <p
                            className="font-tiro mt-1 line-clamp-1 text-sm"
                            style={{ color: "var(--ink-secondary)" }}
                          >
                            {story.hindiSubline}
                          </p>
                        )}
                      </div>

                      {/* Circular Arrow */}
                      <span
                        className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 group-hover:border-[#d91e26] group-hover:bg-[#d91e26] group-hover:text-white sm:flex"
                        style={{ borderColor: "var(--hairline-strong)" }}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= BAND 02: KILLER INTERACTIVE EXPANDING CINEMA GALLERY ================= */}
      <div className="editorial-band-in w-full bg-[#070708] px-5 py-16 text-[#f5f2eb] sm:px-8 sm:py-22 lg:px-14 xl:px-16">
        {/* Top Row: Bold English Title Left + Action Right */}
        <div className="mb-10 flex flex-col justify-between gap-5 border-b border-white/15 pb-6 md:flex-row md:items-end">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 bg-[#d91e26]" />
              <span className="font-ui text-xs font-extrabold tracking-[0.24em] text-[#ff4d52] uppercase">
                02 / MAGAZINE FOCUS
              </span>
            </div>
            <h2
              className="font-magazine mt-2 leading-none font-bold text-white uppercase"
              style={{ fontSize: "clamp(2.3rem, 4.2vw, 4.2rem)" }}
            >
              VISUAL REPORTS
              <span className="text-[#d91e26]">.</span>
            </h2>
          </div>

          <div className="font-ui flex items-center gap-6">
            <span className="hidden text-xs font-semibold tracking-[0.16em] text-white/50 uppercase lg:inline">
              HOVER ANY STORY TO EXPAND
            </span>
            <Link
              href="/latest"
              className="inline-flex items-center gap-2 border border-white/25 px-5 py-2.5 text-[11px] font-extrabold tracking-[0.18em] text-white uppercase transition hover:border-[#d91e26] hover:bg-[#d91e26]"
            >
              <span>ALL SPECIALS</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Interactive Expanding Cinema Panels */}
        <div className="flex flex-col gap-4 lg:h-[520px] lg:flex-row">
          {accordionStories.map((story, idx) => {
            const isExpanded = expandedIdx === idx;
            return (
              <article
                key={story.id}
                onMouseEnter={() => setExpandedIdx(idx)}
                onFocus={() => setExpandedIdx(idx)}
                className={`group relative flex min-h-[340px] flex-col justify-between overflow-hidden border transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] lg:min-h-0 ${
                  isExpanded
                    ? "border-[#d91e26]/80 lg:flex-[2.4]"
                    : "border-white/15 lg:flex-[1]"
                }`}
              >
                {/* Background Cinema Image */}
                <img
                  src={cropImg(
                    story.imageUrl,
                    "c_fill,g_auto,f_auto,q_auto:good,w_1280,h_720"
                  )}
                  alt={story.title}
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${
                    isExpanded
                      ? "scale-[1.03] opacity-90"
                      : "scale-100 opacity-45 grayscale-[30%] group-hover:opacity-65"
                  }`}
                />

                {/* Clean Dark Scrim */}
                <div
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                    isExpanded
                      ? "bg-gradient-to-t from-[#070708] via-[#070708]/45 to-black/25"
                      : "bg-gradient-to-t from-[#070708]/95 via-[#070708]/60 to-black/45"
                  }`}
                />

                {/* Top Bar: Category + Index */}
                <div className="relative z-10 flex items-center justify-between p-5 sm:p-6">
                  <span
                    className={`font-ui px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] uppercase transition-colors ${
                      isExpanded
                        ? "bg-[#d91e26] text-white"
                        : "bg-black/70 text-white/80"
                    }`}
                  >
                    {getDeskLabel(story.category)}
                  </span>

                  <span
                    className={`font-magazine text-3xl leading-none font-bold transition-colors sm:text-4xl ${
                      isExpanded ? "text-white" : "text-white/30"
                    }`}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Bottom Content Block */}
                <div className="relative z-10 mt-auto p-5 sm:p-7">
                  <Link
                    href={`/${story.category.toLowerCase()}/${story.slug}`}
                    className="block"
                  >
                    <h3
                      className={`font-magazine leading-[1.16] font-bold text-white transition-all duration-500 ${
                        isExpanded
                          ? "text-2xl sm:text-3xl xl:text-[34px]"
                          : "line-clamp-3 text-xl"
                      }`}
                    >
                      {story.title}
                    </h3>

                    <div
                      className={`overflow-hidden transition-all duration-500 ${
                        isExpanded
                          ? "mt-3 max-h-40 opacity-100"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      <p className="font-tiro line-clamp-2 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                        {story.hindiSubline || story.summary}
                      </p>

                      <div className="font-ui mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                        <span className="text-[11px] font-bold tracking-[0.16em] text-white/65 uppercase">
                          {story.readTime || "3 MIN READ"} • {story.adminName}
                        </span>

                        <span className="inline-flex items-center gap-2 bg-[#d91e26] px-4 py-2 text-[11px] font-extrabold tracking-[0.18em] text-white uppercase">
                          <span>READ STORY</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}