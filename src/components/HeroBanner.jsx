"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/data/sampleNews";
import { extractQuotedHighlight } from "@/lib/quoteExtractor";

const NAV_DESKS = CATEGORIES.filter((c) => c !== "HOME");

const DESK_LABELS = {
  ALL: "FRONT PAGE",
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

export default function HeroBanner({ initialArticles = [] }) {
  const router = useRouter();
  const [theme, setTheme] = useState("dark");
  const [selectedDesk, setSelectedDesk] = useState("ALL");
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [todayDate, setTodayDate] = useState("");

  const heroRef = useRef(null);
  const bgImgRef = useRef(null);
  const copyRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem("tin_theme");
    const initial = saved === "light" ? "light" : "dark";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);

    const formatted = new Intl.DateTimeFormat("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());
    setTodayDate(formatted.toUpperCase());
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("tin_theme", next);
  };

  const deskArticles = useMemo(() => {
    if (selectedDesk === "ALL" || selectedDesk === "LATEST") {
      return initialArticles;
    }
    const filtered = initialArticles.filter(
      (a) => a.category?.toUpperCase() === selectedDesk
    );
    return filtered.length > 0 ? filtered : initialArticles;
  }, [initialArticles, selectedDesk]);

  const coverPool = useMemo(() => deskArticles.slice(0, 5), [deskArticles]);

  useEffect(() => {
    setActiveIdx(0);
  }, [selectedDesk]);

  // Smooth GSAP Magazine Cover Crossfade & Slow Cinema Zoom
  useEffect(() => {
    if (!coverPool.length) return;

    const ctx = gsap.context(() => {
      if (bgImgRef.current) {
        gsap.fromTo(
          bgImgRef.current,
          { scale: 1.05, opacity: 0.6 },
          { scale: 1.0, opacity: 1, duration: 1.05, ease: "power3.out" }
        );
      }
      if (copyRef.current) {
        gsap.fromTo(
          copyRef.current.querySelectorAll(".hero-stagger"),
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.07,
            ease: "power3.out",
          }
        );
      }
    }, heroRef);

    return () => ctx.revert();
  }, [activeIdx, selectedDesk, coverPool.length]);

  // Auto-advance cover story with smooth Crimson progress line (pauses on hover)
  useEffect(() => {
    if (coverPool.length <= 1 || isPaused) {
      if (progressRef.current) gsap.killTweensOf(progressRef.current);
      return;
    }

    const tween = gsap.fromTo(
      progressRef.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 7,
        ease: "none",
        transformOrigin: "left center",
        onComplete: () => {
          setActiveIdx((prev) => (prev + 1) % coverPool.length);
        },
      }
    );

    return () => tween.kill();
  }, [activeIdx, coverPool.length, isPaused]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/latest?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
  };

  if (!coverPool.length) return null;

  const safeIdx = activeIdx % coverPool.length;
  const activeStory = coverPool[safeIdx];
  const { quote: activeQuote, isQuoted: hasQuote } = extractQuotedHighlight(
    activeStory.content,
    activeStory.summary
  );

  return (
    <section
      ref={heroRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#080809] text-[#f5f2eb]"
    >
      {/* ================= 1. CRISP 2K FULL-BLEED CINEMATIC COVER PHOTO ================= */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          ref={bgImgRef}
          key={activeStory.id}
          src={cropImg(
            activeStory.imageUrl,
            "c_fill,g_auto,f_auto,q_auto:best,w_2560,h_1440"
          )}
          alt={activeStory.title}
          className="h-full w-full object-cover object-center will-change-transform"
        />

        {/* Balanced Netflix-style directional scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#070708]/88 via-[#070708]/38 to-[#070708]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070708]/95 via-transparent to-[#070708]/60" />

        {/* Signature Red Edge Accent */}
        <span
          aria-hidden="true"
          className="absolute top-32 left-0 h-32 w-[4px] bg-[#d91e26]"
        />
      </div>

      {/* ================= 2. FULL-WIDTH MAGAZINE MASTHEAD & ENGLISH NAV ================= */}
      <header className="relative z-30 w-full border-b border-white/12 bg-[#080809]/55 backdrop-blur-sm">
        {/* Top Utility & Date Strip */}
        <div className="font-ui flex w-full items-center justify-between border-b border-white/10 px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase sm:px-8 lg:px-14 xl:px-16">
          <div className="flex items-center gap-3 text-white/80">
            <span className="inline-block h-2 w-2 rounded-full bg-[#d91e26]" />
            <span>{todayDate || "NEW DELHI EDITION"}</span>
            <span className="hidden opacity-35 sm:inline">|</span>
            <span className="hidden text-white/60 sm:inline">
              NEW DELHI • INDEPENDENT PRESS
            </span>
          </div>

          <div className="flex items-center gap-5">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="inline-flex items-center gap-2 text-white/90 transition hover:text-[#ff4d52]"
            >
              {searchOpen ? (
                <X className="h-3.5 w-3.5" />
              ) : (
                <Search className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">SEARCH</span>
            </button>

            <span className="h-3.5 w-[1px] bg-white/20" />

            <button
              onClick={toggleTheme}
              aria-label="Toggle reading mode"
              className="inline-flex items-center gap-2 text-white/90 transition hover:text-[#ff4d52]"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#ff4d52]" />
                  <span className="hidden sm:inline">PAPER MODE</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">OBSIDIAN</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Brand + Crisp Bold English Category Nav */}
        <div className="flex w-full flex-col justify-between gap-3 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:px-14 xl:px-16">
          <Link href="/" className="group flex items-baseline gap-3">
            <span className="font-magazine text-2xl leading-none font-bold tracking-[0.04em] text-white uppercase sm:text-3xl xl:text-[36px]">
              THE INDIAN NEWSPAPER
              <span className="text-[#d91e26]">.</span>
            </span>
          </Link>

          <nav
            className="no-scrollbar font-ui flex items-center overflow-x-auto"
            aria-label="News categories"
          >
            {["ALL", ...NAV_DESKS].map((desk, idx) => {
              const isActive = selectedDesk === desk;
              return (
                <div key={desk} className="flex shrink-0 items-center">
                  {idx > 0 && (
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-[1px] bg-white/20"
                    />
                  )}
                  <button
                    onClick={() => setSelectedDesk(desk)}
                    className={`relative px-4 py-1.5 text-xs font-bold tracking-[0.16em] uppercase transition-colors sm:text-[13px] xl:px-5 xl:text-sm ${
                      isActive
                        ? "text-white"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    {getDeskLabel(desk)}
                    {isActive && (
                      <span className="absolute right-4 -bottom-1.5 left-4 h-[2.5px] bg-[#d91e26] xl:right-5 xl:left-5" />
                    )}
                  </button>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <form
            onSubmit={handleSearchSubmit}
            className="border-t border-white/12 bg-[#0b0b0c]/95 px-5 py-3.5 sm:px-8 lg:px-14 xl:px-16"
          >
            <div className="flex w-full items-center gap-3">
              <Search className="h-4 w-4 shrink-0 text-[#d91e26]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search stories, topics, or keywords..."
                autoFocus
                className="font-ui w-full bg-transparent text-sm text-white placeholder-white/45 outline-none sm:text-base"
              />
              <button
                type="submit"
                className="font-ui bg-[#d91e26] px-6 py-2 text-xs font-bold tracking-[0.18em] text-white uppercase transition hover:bg-[#ef2b33]"
              >
                SEARCH
              </button>
            </div>
          </form>
        )}
      </header>

      {/* ================= 3. EDGE-TO-EDGE CINEMA COVER STAGE ================= */}
      <div className="relative z-20 flex w-full flex-1 items-end px-5 py-10 sm:px-8 sm:py-12 lg:px-14 lg:py-14 xl:px-16">
        <div className="flex w-full flex-col justify-between gap-10 lg:flex-row lg:items-end">
          {/* ---------- FAR LEFT: COMMANDING COVER HEADLINE & REPORT SUMMARY ---------- */}
          <div ref={copyRef} className="w-full max-w-3xl xl:max-w-[840px]">
            {/* Editorial Kicker + Issue Counter */}
            <div className="hero-stagger font-ui flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-2 bg-[#d91e26] px-4 py-1.5 text-[11px] font-extrabold tracking-[0.18em] text-white uppercase sm:text-xs">
                <span>COVER STORY</span>
                <span className="opacity-60">•</span>
                <span>{getDeskLabel(activeStory.category)}</span>
              </span>

              <span className="text-xs font-bold tracking-[0.22em] text-white/75 uppercase sm:text-sm">
                {String(safeIdx + 1).padStart(2, "0")} /{" "}
                {String(coverPool.length).padStart(2, "0")}
              </span>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-white/80 uppercase">
                <Clock className="h-3.5 w-3.5 text-[#d91e26]" />
                {activeStory.readTime || "3 MIN READ"}
              </span>
            </div>

            {/* Massive Magazine Cover Headline (Hindi / English seamless) */}
            <Link
              href={`/${activeStory.category.toLowerCase()}/${activeStory.slug}`}
              className="hero-stagger group mt-5 block"
            >
              <h1
                className="font-magazine leading-[1.12] font-bold text-[#faf8f4] drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)] transition-colors group-hover:text-white"
                style={{ fontSize: "clamp(2.35rem, 4.6vw, 4.7rem)" }}
              >
                {activeStory.title}
              </h1>
            </Link>

            {/* Subline / Lead Deck */}
            {activeStory.hindiSubline && (
              <p className="hero-stagger font-tiro mt-4 max-w-2xl text-xl leading-relaxed text-white/95 drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-2xl">
                {activeStory.hindiSubline}
              </p>
            )}

            <p className="hero-stagger font-tiro mt-3 max-w-2xl line-clamp-2 text-base leading-relaxed text-white/80 sm:text-lg">
              {activeStory.summary}
            </p>

            {/* Auto-Extracted Pull Quote */}
            {hasQuote && activeQuote && (
              <blockquote className="hero-stagger font-tiro mt-5 max-w-2xl border-l-[3px] border-[#d91e26] bg-[#09090b]/55 py-3 pr-5 pl-5 text-base leading-relaxed text-white/95 italic backdrop-blur-xs sm:text-lg">
                “{activeQuote}”
              </blockquote>
            )}

            {/* Cover Actions + Byline + Prev/Next Controls */}
            <div className="hero-stagger mt-8 flex flex-wrap items-center justify-between gap-6 border-t border-white/18 pt-6">
              <div className="flex flex-wrap items-center gap-6">
                <Link
                  href={`/${activeStory.category.toLowerCase()}/${activeStory.slug}`}
                  className="font-ui inline-flex items-center gap-2.5 bg-[#d91e26] px-7 py-3.5 text-xs font-extrabold tracking-[0.2em] text-white uppercase shadow-xl transition hover:bg-[#ef2b33] sm:text-sm"
                >
                  <span>READ FULL STORY</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>

                <div className="font-ui border-l border-white/25 pl-5">
                  <div className="text-[10px] font-semibold tracking-[0.18em] text-white/55 uppercase">
                    REPORTED BY
                  </div>
                  <div className="mt-0.5 text-sm font-bold tracking-[0.14em] text-white uppercase">
                    {activeStory.adminName}
                  </div>
                </div>
              </div>

              {coverPool.length > 1 && (
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() =>
                      setActiveIdx(
                        (prev) => (prev - 1 + coverPool.length) % coverPool.length
                      )
                    }
                    aria-label="Previous story"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/45 text-white backdrop-blur-xs transition hover:border-[#d91e26] hover:bg-[#d91e26]"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() =>
                      setActiveIdx((prev) => (prev + 1) % coverPool.length)
                    }
                    aria-label="Next story"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/45 text-white backdrop-blur-xs transition hover:border-[#d91e26] hover:bg-[#d91e26]"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* ---------- FAR RIGHT: SLEEK OBSIDIAN MAGAZINE COVER DOCK ---------- */}
          <aside className="w-full shrink-0 lg:w-[430px] xl:w-[495px]">
            <div className="border border-white/15 bg-[#0a0a0c]/78 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-md">
              {/* Dock Header */}
              <div className="font-ui flex items-center justify-between border-b border-white/12 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 bg-[#d91e26]" />
                  <span className="text-xs font-extrabold tracking-[0.2em] text-white uppercase sm:text-[13px]">
                    TODAY’S EDITION
                  </span>
                </div>
                <Link
                  href="/latest"
                  className="text-[11px] font-bold tracking-[0.16em] text-white/70 uppercase transition hover:text-[#ff4d52]"
                >
                  VIEW ALL →
                </Link>
              </div>

              {/* Interactive Story List with Active Crimson Progress */}
              <div className="divide-y divide-white/10">
                {coverPool.map((story, idx) => {
                  const isCurrent = idx === safeIdx;
                  return (
                    <button
                      key={story.id}
                      onClick={() => setActiveIdx(idx)}
                      className={`group relative flex w-full items-center gap-4 px-5 py-4 text-left transition-colors ${
                        isCurrent ? "bg-white/[0.09]" : "hover:bg-white/[0.04]"
                      }`}
                    >
                      {/* Active Left Red Indicator */}
                      {isCurrent && (
                        <span className="absolute top-0 bottom-0 left-0 w-[3.5px] bg-[#d91e26]" />
                      )}

                      {/* Crisp Thumbnail */}
                      <div className="relative h-[66px] w-[86px] shrink-0 overflow-hidden border border-white/15 bg-black">
                        <img
                          src={cropImg(
                            story.imageUrl,
                            "c_fill,g_auto,f_auto,q_auto:good,w_260,h_200"
                          )}
                          alt={story.title}
                          className={`h-full w-full object-cover transition-transform duration-500 ${
                            isCurrent
                              ? "scale-105 opacity-100"
                              : "opacity-80 group-hover:scale-105 group-hover:opacity-100"
                          }`}
                        />
                      </div>

                      {/* Story Meta & Headline */}
                      <div className="min-w-0 flex-1">
                        <div className="font-ui flex items-center justify-between gap-2 text-[10px] font-bold tracking-[0.18em] uppercase">
                          <span
                            className={
                              isCurrent ? "text-[#ff4d52]" : "text-white/55"
                            }
                          >
                            {getDeskLabel(story.category)}
                          </span>
                          <span className="text-white/40">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <h3
                          className={`font-tiro mt-1 line-clamp-2 text-[15px] leading-snug transition-colors xl:text-base ${
                            isCurrent
                              ? "font-bold text-white"
                              : "text-white/80 group-hover:text-white"
                          }`}
                        >
                          {story.title}
                        </h3>
                      </div>

                      {/* Animated Crimson Progress Bar on Active Item */}
                      {isCurrent && coverPool.length > 1 && (
                        <div className="absolute right-0 bottom-0 left-0 h-[2.5px] bg-white/10">
                          <div
                            ref={progressRef}
                            className="h-full w-full bg-[#d91e26]"
                            style={{ transform: "scaleX(0)" }}
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ================= 4. FULL-WIDTH OBSIDIAN & RED BREAKING WIRE ================= */}
      <div className="relative z-20 w-full border-t border-white/15 bg-[#070708]/95">
        <div className="flex w-full items-center gap-5 px-5 py-3.5 sm:px-8 lg:px-14 xl:px-16">
          <span className="font-ui shrink-0 bg-[#d91e26] px-3.5 py-1 text-[11px] font-extrabold tracking-[0.2em] text-white uppercase">
            LATEST WIRE
          </span>

          <div className="no-scrollbar flex flex-1 items-center gap-8 overflow-x-auto">
            {deskArticles.slice(0, 6).map((story, idx) => (
              <Link
                key={story.id}
                href={`/${story.category.toLowerCase()}/${story.slug}`}
                className="font-tiro flex shrink-0 items-center gap-2.5 text-sm text-white/85 transition hover:text-white"
              >
                <span className="font-ui text-xs font-bold text-[#d91e26]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="max-w-[340px] truncate">{story.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}