"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight, ArrowUpRight, Clock, Search, X } from "lucide-react";

const DESK_DESCRIPTIONS = {
  LATEST:
    "Live chronological dispatches across India, politics, technology, health, entertainment, and global affairs.",
  DAILY:
    "Essential daily national coverage, breaking developments, and ground-level reporting from across India.",
  POLITICS:
    "Parliamentary proceedings, policy shifts, electoral analysis, and national governance reporting.",
  TECHNOLOGY:
    "Artificial intelligence, hardware reviews, digital infrastructure, and emerging tech shaping India.",
  WORLD:
    "Geopolitics, international relations, global economy, and major developments beyond Indian borders.",
  HEALTH:
    "Science-backed nutrition guides, public health reporting, wellness research, and medical breakthroughs.",
  ENTERTAINMENT:
    "Cinema, streaming releases, cultural debates, and major stories from Indian and global entertainment.",
};

function cropImg(url, transform) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  return url.replace("/upload/", `/upload/${transform}/`);
}

export default function CategoryDeskView({
  categoryName = "LATEST",
  articles = [],
  initialQuery = "",
}) {
  const [query, setQuery] = useState(initialQuery);
  const deskRef = useRef(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter((item) => {
      const haystack = `${item.title || ""} ${item.hindiSubline || ""} ${
        item.summary || ""
      } ${item.category || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [articles, query]);

  useEffect(() => {
    if (!deskRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".desk-enter",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: "power3.out",
        }
      );
    }, deskRef);

    return () => ctx.revert();
  }, [categoryName, query]);

  const upper = String(categoryName).toUpperCase();
  const leadStory = filtered[0] || null;
  const gridStories = filtered.slice(1);

  return (
    <section
      ref={deskRef}
      className="min-h-[80vh] w-full"
      style={{
        backgroundColor: "var(--paper-bg)",
        color: "var(--ink-primary)",
      }}
    >
      {/* ================= 1. GIANT EDGE-TO-EDGE DESK MASTHEAD ================= */}
      <div
        className="w-full border-b px-5 py-12 sm:px-8 sm:py-16 lg:px-14 xl:px-16"
        style={{ borderColor: "var(--hairline-strong)" }}
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="desk-enter lg:col-span-8">
            <div className="font-ui flex items-center gap-3 text-xs font-extrabold tracking-[0.24em] uppercase">
              <span className="h-2.5 w-2.5 bg-[#d91e26]" />
              <span style={{ color: "var(--brand-red)" }}>
                NEWSROOM DESK ARCHIVE
              </span>
              <span style={{ color: "var(--ink-muted)" }}>•</span>
              <span style={{ color: "var(--ink-muted)" }}>
                {String(filtered.length).padStart(2, "0")} DISPATCHES
              </span>
            </div>

            <h1
              className="font-magazine mt-3 leading-[0.94] font-bold tracking-[-0.015em] uppercase"
              style={{ fontSize: "clamp(2.8rem, 5.2vw, 5.4rem)" }}
            >
              {upper}
              <span style={{ color: "var(--brand-red)" }}>.</span>
            </h1>

            <p
              className="font-ui mt-4 max-w-2xl text-sm leading-relaxed sm:text-base"
              style={{ color: "var(--ink-secondary)" }}
            >
              {DESK_DESCRIPTIONS[upper] ||
                `Verified reporting and in-depth stories from the ${upper.toLowerCase()} desk.`}
            </p>
          </div>

          {/* Live Desk Search Input */}
          <div className="desk-enter lg:col-span-4">
            <div
              className="flex items-center gap-3 border px-4 py-3.5"
              style={{
                backgroundColor: "var(--paper-surface)",
                borderColor: "var(--hairline-strong)",
              }}
            >
              <Search className="h-4 w-4 shrink-0 text-[#d91e26]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter inside ${upper.toLowerCase()}...`}
                className="font-ui w-full bg-transparent text-sm outline-none"
                style={{ color: "var(--ink-primary)" }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear filter"
                  className="text-current opacity-60 transition hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================= 2. DESK STORIES STAGE ================= */}
      <div className="w-full px-5 py-12 sm:px-8 sm:py-16 lg:px-14 xl:px-16">
        {!leadStory ? (
          <div
            className="border p-12 text-center sm:p-16"
            style={{
              backgroundColor: "var(--paper-surface)",
              borderColor: "var(--hairline)",
            }}
          >
            <h2 className="font-magazine text-3xl font-bold uppercase">
              NO MATCHING STORIES FOUND
            </h2>
            <p
              className="font-ui mt-3 text-sm sm:text-base"
              style={{ color: "var(--ink-secondary)" }}
            >
              {query
                ? `No dispatches matched "${query}" in this desk.`
                : "New reports are being filed for this section shortly."}
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="font-ui bg-[#d91e26] px-6 py-3 text-xs font-extrabold tracking-[0.2em] text-white uppercase"
                >
                  CLEAR FILTER
                </button>
              )}
              <Link
                href="/latest"
                className="font-ui border px-6 py-3 text-xs font-extrabold tracking-[0.2em] uppercase transition hover:border-[#d91e26] hover:bg-[#d91e26] hover:text-white"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                BROWSE ALL STORIES
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-12">
            {/* TOP LEAD FEATURE SPLIT CARD */}
            <article className="desk-enter group overflow-hidden border border-white/15 bg-[#0a0a0c] text-[#f5f2eb] shadow-[0_26px_65px_-20px_rgba(0,0,0,0.8)]">
              <Link
                href={`/${leadStory.category.toLowerCase()}/${leadStory.slug}`}
                className="grid grid-cols-1 lg:grid-cols-12"
              >
                {/* Left 7 Cols: Crisp 16:9 Photo */}
                <div className="relative aspect-[16/9] overflow-hidden bg-black lg:col-span-7 lg:aspect-auto lg:min-h-[430px]">
                  <img
                    src={cropImg(
                      leadStory.imageUrl,
                      "c_fill,g_auto,f_auto,q_auto:best,w_1440,h_810"
                    )}
                    alt={leadStory.title}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="font-ui absolute top-5 left-5 bg-[#d91e26] px-3.5 py-1 text-[11px] font-extrabold tracking-[0.2em] text-white uppercase">
                    LEAD REPORT • {leadStory.category}
                  </span>
                </div>

                {/* Right 5 Cols: Editorial Details */}
                <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
                  <div>
                    <div className="font-ui flex items-center gap-3 text-[11px] font-bold tracking-[0.18em] text-white/60 uppercase">
                      <Clock className="h-3.5 w-3.5 text-[#d91e26]" />
                      <span>{leadStory.readTime || "3 MIN READ"}</span>
                      <span>•</span>
                      <span>{leadStory.publishedAgo}</span>
                    </div>

                    <h2 className="font-magazine mt-4 text-2xl leading-[1.14] font-bold text-white transition-colors group-hover:text-[#ff4d52] sm:text-4xl">
                      {leadStory.title}
                    </h2>

                    {leadStory.hindiSubline && (
                      <p className="font-tiro mt-4 text-lg leading-relaxed text-white/85">
                        {leadStory.hindiSubline}
                      </p>
                    )}

                    <p className="font-tiro mt-3 line-clamp-3 text-base leading-relaxed text-white/70">
                      {leadStory.summary}
                    </p>
                  </div>

                  <div className="font-ui mt-8 flex items-center justify-between border-t border-white/15 pt-5">
                    <span className="text-[11px] font-bold tracking-[0.16em] text-white/65 uppercase">
                      BY {leadStory.adminName}
                    </span>

                    <span className="inline-flex items-center gap-2 bg-[#d91e26] px-5 py-2.5 text-[11px] font-extrabold tracking-[0.18em] text-white uppercase">
                      <span>READ STORY</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </article>

            {/* REMAINING 3-COLUMN EDITORIAL GRID */}
            {gridStories.length > 0 && (
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {gridStories.map((story, idx) => (
                  <article
                    key={story.id}
                    className="desk-enter group flex flex-col justify-between border transition-all duration-300 hover:-translate-y-1 hover:border-[#d91e26]"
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
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                          <img
                            src={cropImg(
                              story.imageUrl,
                              "c_fill,g_auto,f_auto,q_auto:good,w_840,h_472"
                            )}
                            alt={story.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                          <span className="font-ui absolute top-3.5 left-3.5 bg-[#0a0a0c]/90 px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-white uppercase">
                            {story.category}
                          </span>
                          <span className="font-magazine absolute right-3.5 bottom-2.5 text-3xl leading-none font-bold text-white/40">
                            {String(idx + 2).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="p-6">
                          <h3 className="editorial-hover font-magazine line-clamp-2 text-2xl leading-[1.2] font-bold">
                            {story.title}
                          </h3>

                          {story.hindiSubline && (
                            <p
                              className="font-tiro mt-2.5 line-clamp-2 text-base leading-relaxed"
                              style={{ color: "var(--ink-secondary)" }}
                            >
                              {story.hindiSubline}
                            </p>
                          )}
                        </div>
                      </div>

                      <div
                        className="font-ui flex items-center justify-between border-t px-6 py-4 text-[10px] font-bold tracking-[0.16em] uppercase"
                        style={{
                          borderColor: "var(--hairline)",
                          color: "var(--ink-muted)",
                        }}
                      >
                        <span>
                          {story.publishedAgo} • {story.readTime || "3 MIN READ"}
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
          </div>
        )}
      </div>
    </section>
  );
}