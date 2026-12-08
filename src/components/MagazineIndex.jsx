"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { extractQuotedHighlight } from "@/lib/quoteExtractor";

const INDEX_TABS = [
  "ALL DESKS",
  "POLITICS",
  "TECHNOLOGY",
  "WORLD",
  "HEALTH",
  "ENTERTAINMENT",
  "DAILY",
];

export default function MagazineIndex({ articles = [] }) {
  const [selectedTab, setSelectedTab] = useState("ALL DESKS");
  const [hoveredId, setHoveredId] = useState(null);

  const visibleStories = useMemo(() => {
    if (selectedTab === "ALL DESKS") {
      return articles.slice(0, 6);
    }
    const filtered = articles.filter(
      (item) => item.category?.toUpperCase() === selectedTab
    );
    return filtered.length > 0 ? filtered.slice(0, 6) : articles.slice(0, 6);
  }, [articles, selectedTab]);

  const activeStory = useMemo(() => {
    return (
      visibleStories.find((s) => s.id === hoveredId) || visibleStories[0] || null
    );
  }, [visibleStories, hoveredId]);

  const { quote: previewQuote } = useMemo(
    () => extractQuotedHighlight(activeStory?.content, activeStory?.summary),
    [activeStory]
  );

  if (!articles.length || !activeStory) return null;

  return (
    <section
      aria-labelledby="index-heading"
      className="relative w-full border-b px-5 py-16 sm:px-10 sm:py-24 lg:px-14"
      style={{
        backgroundColor: "var(--paper-bg)",
        borderColor: "var(--hairline)",
      }}
    >
      {/* Top Section Header + Hairline Desk Tabs */}
      <div
        className="mb-10 flex flex-col justify-between gap-6 border-b pb-5 lg:flex-row lg:items-end"
        style={{ borderColor: "var(--hairline-strong)" }}
      >
        <div>
          <div
            className="text-[10px] font-bold tracking-[0.28em] uppercase"
            style={{ color: "var(--editorial-accent)" }}
          >
            SECTION III — DESK ARCHIVE
          </div>
          <h2
            id="index-heading"
            className="font-magazine mt-1.5 text-3xl leading-none font-semibold tracking-[0.04em] uppercase sm:text-4xl"
            style={{ color: "var(--ink-primary)" }}
          >
            THE EDITORIAL INDEX
          </h2>
        </div>

        {/* Hairline Category Switcher */}
        <div className="no-scrollbar flex items-center gap-5 overflow-x-auto sm:gap-7">
          {INDEX_TABS.map((tab) => {
            const isActive = selectedTab === tab;
            return (
              <button
                key={tab}
                onClick={() => {
                  setSelectedTab(tab);
                  setHoveredId(null);
                }}
                className="relative shrink-0 pb-1 text-[10px] font-extrabold tracking-[0.22em] uppercase transition-opacity"
                style={{
                  color: isActive
                    ? "var(--ink-primary)"
                    : "var(--ink-secondary)",
                  opacity: isActive ? 1 : 0.7,
                }}
              >
                {tab}
                {isActive && (
                  <span
                    className="absolute right-0 -bottom-1 left-0 h-[1.5px]"
                    style={{ backgroundColor: "var(--editorial-accent)" }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Split: Left Numbered List | Right Sticky Live Preview */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
        {/* LEFT 7 COLS: NUMBERED EDITORIAL ROWS */}
        <div
          className="divide-y lg:col-span-7"
          style={{ borderColor: "var(--hairline)" }}
        >
          {visibleStories.map((story, idx) => {
            const isHighlighted = story.id === activeStory.id;
            return (
              <article
                key={story.id}
                onMouseEnter={() => setHoveredId(story.id)}
                onFocus={() => setHoveredId(story.id)}
                className="group py-6 first:pt-0"
                style={{ borderColor: "var(--hairline)" }}
              >
                <Link
                  href={`/${story.category.toLowerCase()}/${story.slug}`}
                  className="grid grid-cols-12 items-start gap-4"
                >
                  {/* Row Number 01-06 */}
                  <div className="col-span-2 sm:col-span-1">
                    <span
                      className="font-magazine text-2xl font-semibold transition-colors sm:text-3xl"
                      style={{
                        color: isHighlighted
                          ? "var(--editorial-accent)"
                          : "var(--ink-muted)",
                      }}
                    >
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* Headline + Meta */}
                  <div className="col-span-9 sm:col-span-10">
                    <div className="flex flex-wrap items-center gap-2.5 text-[10px] font-bold tracking-[0.2em] uppercase">
                      <span style={{ color: "var(--editorial-accent)" }}>
                        {story.category}
                      </span>
                      <span style={{ color: "var(--ink-muted)" }}>•</span>
                      <span style={{ color: "var(--ink-muted)" }}>
                        {story.publishedAgo}
                      </span>
                      <span style={{ color: "var(--ink-muted)" }}>•</span>
                      <span style={{ color: "var(--ink-muted)" }}>
                        {story.readTime}
                      </span>
                    </div>

                    <h3
                      className={`font-magazine mt-2 text-2xl leading-[1.15] font-semibold uppercase transition-transform duration-300 sm:text-[26px] ${
                        isHighlighted ? "translate-x-1.5" : ""
                      }`}
                      style={{ color: "var(--ink-primary)" }}
                    >
                      {story.title}
                    </h3>

                    {story.hindiSubline && (
                      <p
                        className="font-tiro mt-1.5 text-sm"
                        style={{ color: "var(--ink-secondary)" }}
                      >
                        {story.hindiSubline}
                      </p>
                    )}

                    <div
                      className="mt-2.5 text-[10px] font-bold tracking-[0.18em] uppercase"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      BY {story.adminName}
                    </div>
                  </div>

                  {/* Subtle Right Arrow */}
                  <div className="col-span-1 flex justify-end pt-2">
                    <ArrowUpRight
                      className={`h-5 w-5 transition-all duration-300 ${
                        isHighlighted
                          ? "translate-x-0.5 -translate-y-0.5 opacity-100"
                          : "opacity-30"
                      }`}
                      style={{
                        color: isHighlighted
                          ? "var(--editorial-accent)"
                          : "var(--ink-primary)",
                      }}
                    />
                  </div>
                </Link>
              </article>
            );
          })}
        </div>

        {/* RIGHT 5 COLS: STICKY LIVE CROSSFADE PREVIEW FRAME (DESKTOP) */}
        <aside className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-10">
            {/* Layered Images for Smooth Zero-Flicker Crossfade on Hover */}
            <div
              className="relative aspect-[4/3] w-full overflow-hidden border bg-black/10"
              style={{ borderColor: "var(--hairline)" }}
            >
              {visibleStories.map((story) => (
                <img
                  key={story.id}
                  src={story.imageUrl}
                  alt={story.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-out"
                  style={{
                    opacity: story.id === activeStory.id ? 1 : 0,
                    transform:
                      story.id === activeStory.id ? "scale(1.0)" : "scale(1.05)",
                  }}
                />
              ))}
            </div>

            {/* Live Preview Excerpt */}
            <div
              className="mt-5 border-t pt-5"
              style={{ borderColor: "var(--hairline)" }}
            >
              <div className="flex items-center justify-between text-[10px] font-extrabold tracking-[0.22em] uppercase">
                <span style={{ color: "var(--editorial-accent)" }}>
                  PREVIEW — {activeStory.category}
                </span>
                <span style={{ color: "var(--ink-muted)" }}>
                  {activeStory.wireTime || activeStory.publishedAgo}
                </span>
              </div>

              <blockquote
                className="font-magazine mt-3 text-xl leading-snug italic"
                style={{ color: "var(--ink-primary)" }}
              >
                “{previewQuote}”
              </blockquote>

              <p
                className="mt-3 text-xs leading-relaxed"
                style={{ color: "var(--ink-secondary)" }}
              >
                {activeStory.summary}
              </p>

              <div className="mt-5">
                <Link
                  href={`/${activeStory.category.toLowerCase()}/${activeStory.slug}`}
                  className="editorial-link gap-1.5 text-[11px] font-extrabold tracking-[0.22em] uppercase"
                  style={{ color: "var(--ink-primary)" }}
                >
                  <span>OPEN FULL STORY</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}