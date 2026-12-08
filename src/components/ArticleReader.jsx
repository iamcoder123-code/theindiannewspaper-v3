"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Link2,
  List,
  Minus,
  Plus,
  Share2,
} from "lucide-react";
import { extractQuotedHighlight } from "@/lib/quoteExtractor";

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

function getInitials(name = "SS") {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/* ================= INLINE MARKDOWN RENDERER (**bold highlight**, *italic*, `code`) ================= */
function renderInlineFormatting(text = "") {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = String(text).split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={idx}
          className="font-bold underline decoration-[#d91e26]/55 decoration-2 underline-offset-4"
          style={{ color: "var(--ink-primary)" }}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-ui rounded bg-[#d91e26]/12 px-2 py-0.5 text-[0.86em] font-semibold"
          style={{ color: "var(--ink-primary)" }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

/* ================= SMART EDITORIAL BLOCK PARSER WITH AUTO-QUESTION HEADINGS ================= */
function parseArticleBlocks(rawContent = "") {
  const lines = String(rawContent).replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;
  let sectionCounter = 0;

  const isTableLine = (line) => {
    const t = line.trim();
    return t.startsWith("|") && t.endsWith("|") && t.split("|").length >= 3;
  };

  const isSeparatorRow = (line) => {
    const cells = line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());
    return cells.every((c) => /^:?-{2,}:?$/.test(c));
  };

  const splitRow = (line) =>
    line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((c) => c.trim());

  // Detects standalone question lines (like "अंडा क्या है?") even if written without ##
  const isStandaloneQuestionHeading = (index) => {
    const t = lines[index].trim();
    const prevBlank = index === 0 || !lines[index - 1].trim();
    const nextBlank = index === lines.length - 1 || !lines[index + 1].trim();
    if (!prevBlank || !nextBlank) return false;
    if (t.length < 8 || t.length > 90) return false;
    if (!t.endsWith("?")) return false;
    if (t.includes("।") || t.includes(". ")) return false;
    if (/^["“'‘]/.test(t)) return false;
    return true;
  };

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal Rule
    if (/^[-*_]{3,}$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Markdown Headings (##, ###, ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const cleanHeading = headingMatch[2].replace(/\*\*/g, "").trim();
      let sectionNum = null;
      let id = `section-${blocks.length}`;

      if (level <= 2) {
        sectionCounter += 1;
        sectionNum = sectionCounter;
        id = `section-${sectionCounter}`;
      }

      blocks.push({
        type: "heading",
        level,
        id,
        sectionNum,
        text: cleanHeading,
      });
      i++;
      continue;
    }

    // Auto-Detected Standalone Question Heading (e.g. "अंडा क्या है?")
    if (isStandaloneQuestionHeading(i)) {
      sectionCounter += 1;
      blocks.push({
        type: "heading",
        level: 2,
        id: `section-${sectionCounter}`,
        sectionNum: sectionCounter,
        text: trimmed.replace(/\*\*/g, "").trim(),
      });
      i++;
      continue;
    }

    // Markdown Table
    if (isTableLine(trimmed)) {
      const tableLines = [];
      while (i < lines.length && isTableLine(lines[i])) {
        tableLines.push(lines[i].trim());
        i++;
      }

      const hasExplicitHeader =
        tableLines.length >= 2 && isSeparatorRow(tableLines[1]);
      let headers = [];
      let rows = [];

      if (hasExplicitHeader) {
        headers = splitRow(tableLines[0]);
        rows = tableLines.slice(2).map(splitRow);
      } else {
        rows = tableLines.filter((l) => !isSeparatorRow(l)).map(splitRow);
      }

      if (headers.length || rows.length) {
        blocks.push({ type: "table", headers, rows });
      }
      continue;
    }

    // Blockquote (> quote)
    if (trimmed.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    // Unordered List (- item, * item, • item)
    if (/^([-*•])\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^([-*•])\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^([-*•])\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Ordered List (1. item)
    if (/^\d+[.)]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Standalone Bold Bureau/Dateline or Subheading line
    if (
      trimmed.startsWith("**") &&
      trimmed.endsWith("**") &&
      trimmed.indexOf("**", 2) === trimmed.length - 2 &&
      trimmed.length <= 95
    ) {
      const cleanText = trimmed.slice(2, -2).trim();
      blocks.push({
        type: blocks.length === 0 ? "bureau" : "subheading",
        text: cleanText,
      });
      i++;
      continue;
    }

    // Standard Paragraph
    const paraLines = [trimmed];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !isTableLine(lines[i]) &&
      !lines[i].trim().startsWith(">") &&
      !/^([-*•])\s+/.test(lines[i].trim()) &&
      !/^\d+[.)]\s+/.test(lines[i].trim()) &&
      !/^[-*_]{3,}$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return blocks;
}

const FONT_SCALE_CONFIG = {
  sm: {
    label: "STD",
    bodyClass: "text-[19px] sm:text-[21px] leading-[1.86]",
    h2Class: "text-2xl sm:text-[30px]",
    h3Class: "text-xl sm:text-2xl",
  },
  md: {
    label: "LARGE",
    bodyClass: "text-[21px] sm:text-[23px] xl:text-[24px] leading-[1.9]",
    h2Class: "text-[26px] sm:text-[32px] xl:text-[34px]",
    h3Class: "text-2xl sm:text-[26px]",
  },
  lg: {
    label: "XL",
    bodyClass: "text-[24px] sm:text-[26px] xl:text-[28px] leading-[1.92]",
    h2Class: "text-3xl sm:text-[36px] xl:text-[40px]",
    h3Class: "text-2xl sm:text-[30px]",
  },
};

export default function ArticleReader({
  article,
  relatedArticles = [],
  deskArticles = [],
}) {
  const [fontSize, setFontSize] = useState("md");
  const [readProgress, setReadProgress] = useState(0);
  const [activeSecId, setActiveSecId] = useState("");
  const [copied, setCopied] = useState(false);

  const pageRef = useRef(null);
  const articleBodyRef = useRef(null);

  const blocks = useMemo(
    () => parseArticleBlocks(article?.content || ""),
    [article?.content]
  );

  // Extract auto Table of Contents from major headings (## & auto-detected questions)
  const tocItems = useMemo(
    () =>
      blocks.filter((b) => b.type === "heading" && b.level <= 2 && b.sectionNum),
    [blocks]
  );

  const { quote: keyStatement, isQuoted: hasKeyQuote } = useMemo(
    () => extractQuotedHighlight(article?.content || "", article?.summary || ""),
    [article?.content, article?.summary]
  );

  // Place editorial pull-quote naturally after 2nd substantial paragraph (skipping short intros)
  const quoteInsertIndex = useMemo(() => {
    if (!hasKeyQuote || !keyStatement) return -1;
    const alreadyHasExplicitQuote = blocks.some((b) => b.type === "quote");
    if (alreadyHasExplicitQuote) return -1;

    let realParaCount = 0;
    let firstRealIdx = -1;
    for (let idx = 0; idx < blocks.length; idx++) {
      if (blocks[idx].type === "paragraph" && blocks[idx].text.length > 65) {
        realParaCount += 1;
        if (firstRealIdx === -1) firstRealIdx = idx;
        if (realParaCount === 2) return idx;
      }
    }
    return firstRealIdx;
  }, [blocks, hasKeyQuote, keyStatement]);

  // Entrance animation
  useEffect(() => {
    if (!pageRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".reader-enter",
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.05,
          ease: "power3.out",
        }
      );
    }, pageRef);

    return () => ctx.revert();
  }, [article?.id]);

  // Reading progress + active TOC heading tracker
  useEffect(() => {
    const handleScroll = () => {
      if (articleBodyRef.current) {
        const rect = articleBodyRef.current.getBoundingClientRect();
        const total =
          articleBodyRef.current.offsetHeight - window.innerHeight * 0.55;
        if (total <= 0) {
          setReadProgress(100);
        } else {
          const scrolled = Math.max(0, -rect.top + window.innerHeight * 0.25);
          const pct = Math.min(
            100,
            Math.max(0, Math.round((scrolled / total) * 100))
          );
          setReadProgress(pct);
        }
      }

      if (tocItems.length > 0) {
        let current = tocItems[0].id;
        for (const item of tocItems) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= 170) {
            current = item.id;
          }
        }
        setActiveSecId(current);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [tocItems]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  const handleWhatsAppShare = () => {
    const text = `${article.title} — ${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleXShare = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        article.title
      )}&url=${encodeURIComponent(window.location.href)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const stepFont = (dir) => {
    const order = ["sm", "md", "lg"];
    const idx = order.indexOf(fontSize);
    const next = order[Math.min(order.length - 1, Math.max(0, idx + dir))];
    setFontSize(next);
  };

  if (!article) return null;

  const scale = FONT_SCALE_CONFIG[fontSize];
  const formattedDate = article.createdAt
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
        .format(new Date(article.createdAt))
        .toUpperCase()
    : article.publishedAgo;

  const sidebarStories = deskArticles.length ? deskArticles : relatedArticles;

  return (
    <article
      ref={pageRef}
      className="relative w-full"
      style={{
        backgroundColor: "var(--paper-bg)",
        color: "var(--ink-primary)",
      }}
    >
      {/* ================= TOP FIXED CRIMSON READING PROGRESS LINE ================= */}
      <div className="fixed top-0 right-0 left-0 z-50 h-[3px] bg-transparent">
        <div
          className="h-full bg-[#d91e26] transition-[width] duration-150 ease-out"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* ================= 1. CENTER-BALANCED EDITORIAL HEADER ================= */}
      <header
        className="w-full border-b"
        style={{ borderColor: "var(--hairline)" }}
      >
        <div className="mx-auto max-w-[1520px] px-5 pt-8 pb-9 sm:px-8 sm:pt-11 sm:pb-11 lg:px-12">
          {/* Breadcrumb + Meta Row */}
          <div className="reader-enter font-ui flex flex-wrap items-center justify-between gap-4 text-xs font-extrabold tracking-[0.2em] uppercase">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 transition hover:text-[#d91e26]"
                style={{ color: "var(--ink-muted)" }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>FRONT PAGE</span>
              </Link>
              <span style={{ color: "var(--ink-muted)" }}>/</span>
              <Link
                href={`/${article.category.toLowerCase()}`}
                className="bg-[#d91e26] px-3.5 py-1 text-white transition hover:bg-[#ef2b33]"
              >
                {getDeskLabel(article.category)}
              </Link>
            </div>

            <div
              className="flex items-center gap-3"
              style={{ color: "var(--ink-muted)" }}
            >
              <span>{formattedDate}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#d91e26]" />
                {article.readTime || "3 MIN READ"}
              </span>
            </div>
          </div>

          {/* Commanding Headline + Subline */}
          <div className="reader-enter mt-6 max-w-5xl">
            <h1
              className="font-magazine leading-[1.14] font-bold tracking-[-0.01em]"
              style={{ fontSize: "clamp(2.3rem, 4.2vw, 4.25rem)" }}
            >
              {article.title}
            </h1>

            {article.hindiSubline && (
              <p
                className="font-tiro mt-4 max-w-4xl text-xl leading-[1.6] sm:text-2xl xl:text-[27px]"
                style={{ color: "var(--ink-secondary)" }}
              >
                {article.hindiSubline}
              </p>
            )}
          </div>

          {/* Byline & Share Strip */}
          <div
            className="reader-enter mt-7 flex flex-wrap items-center justify-between gap-5 border-t pt-5"
            style={{ borderColor: "var(--hairline)" }}
          >
            <div className="flex items-center gap-3.5">
              <div className="font-ui flex h-12 w-12 shrink-0 items-center justify-center bg-[#d91e26] text-sm font-extrabold tracking-widest text-white">
                {getInitials(article.adminName)}
              </div>
              <div className="font-ui">
                <div className="text-xs font-extrabold tracking-[0.18em] uppercase sm:text-sm">
                  BY {article.adminName}
                </div>
                <div
                  className="mt-0.5 text-[11px] font-semibold tracking-[0.16em] uppercase"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {article.role || "CHIEF EDITOR"} • NEW DELHI DESK
                </div>
              </div>
            </div>

            <div className="font-ui flex flex-wrap items-center gap-2.5 text-[11px] font-extrabold tracking-[0.18em] uppercase">
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center gap-1.5 border px-4 py-2.5 transition hover:border-[#d91e26] hover:bg-[#d91e26] hover:text-white"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>WHATSAPP</span>
              </button>

              <button
                type="button"
                onClick={handleXShare}
                className="inline-flex items-center gap-1.5 border px-4 py-2.5 transition hover:border-[#d91e26] hover:bg-[#d91e26] hover:text-white"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <span>POST ON X</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 border px-4 py-2.5 transition hover:border-[#d91e26] hover:bg-[#d91e26] hover:text-white"
                style={{
                  borderColor: copied ? "#d91e26" : "var(--hairline-strong)",
                  backgroundColor: copied ? "#d91e26" : "transparent",
                  color: copied ? "#ffffff" : "var(--ink-primary)",
                }}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>COPIED</span>
                  </>
                ) : (
                  <>
                    <Link2 className="h-3.5 w-3.5" />
                    <span>COPY LINK</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ================= 2. BALANCED 2-COLUMN READING STAGE (CENTERED ON 2K SCREENS) ================= */}
      <div className="mx-auto max-w-[1520px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 xl:gap-14">
          {/* ---------- LEFT 8 COLS: FULL-WIDTH HERO + HIGH-CONTRAST EDITORIAL BODY ---------- */}
          <div ref={articleBodyRef} className="lg:col-span-8">
            {/* Crisp Full-Width 16:9 Cover Banner */}
            <figure className="reader-enter relative overflow-hidden border border-white/12 bg-black shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]">
              <div className="aspect-[16/9] w-full overflow-hidden">
                <img
                  src={cropImg(
                    article.imageUrl,
                    "c_fill,g_auto,f_auto,q_auto:best,w_1920,h_1080"
                  )}
                  alt={article.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-1 w-28 bg-[#d91e26]"
              />
            </figure>

            {/* Mobile-Only Compact Summary */}
            {article.summary && (
              <div
                className="reader-enter mt-7 border-l-[4px] border-[#d91e26] p-5 lg:hidden"
                style={{ backgroundColor: "var(--paper-surface)" }}
              >
                <div className="font-ui text-xs font-extrabold tracking-[0.2em] text-[#d91e26] uppercase">
                  IN BRIEF
                </div>
                <p
                  className="font-tiro mt-2 text-lg leading-relaxed"
                  style={{ color: "var(--ink-primary)" }}
                >
                  {article.summary}
                </p>
              </div>
            )}

            {/* Full 8-Column Article Sheet — No Empty Gap, Large Comfortable Hindi Typography */}
            <div className="reader-enter font-tiro mt-10 w-full">
              {blocks.map((block, index) => {
                const showMidQuoteHere = index === quoteInsertIndex;

                return (
                  <div key={index}>
                    {/* 1. Crisp Bureau Dateline Tag */}
                    {block.type === "bureau" && (
                      <div className="mb-7 inline-flex items-center gap-3 border border-white/12 bg-[#0d0d10] px-4 py-2 text-[#f5f2eb]">
                        <span className="h-2 w-2 bg-[#d91e26]" />
                        <span className="font-tiro text-base font-bold sm:text-lg">
                          {block.text}
                        </span>
                      </div>
                    )}

                    {/* 2. HIGH-CONTRAST DARK SECTION HEADING + GIANT CRIMSON 01 / 02 NUMBER */}
                    {block.type === "heading" &&
                      (block.level <= 2 ? (
                        <div
                          id={block.id}
                          className="mt-14 mb-7 scroll-mt-28 overflow-hidden border border-white/12 border-l-[5px] border-l-[#d91e26] bg-[#0e0e11] px-6 py-5 text-[#f5f2eb] shadow-[0_18px_40px_-20px_rgba(0,0,0,0.65)] sm:px-8 sm:py-6"
                        >
                          <div className="flex items-center gap-5 sm:gap-6">
                            {block.sectionNum && (
                              <span className="font-magazine shrink-0 border-r border-white/15 pr-5 text-4xl leading-none font-bold text-[#d91e26] sm:pr-6 sm:text-5xl">
                                {String(block.sectionNum).padStart(2, "0")}
                              </span>
                            )}
                            <h2
                              className={`font-magazine leading-[1.25] font-bold text-white ${scale.h2Class}`}
                            >
                              {block.text}
                            </h2>
                          </div>
                        </div>
                      ) : (
                        <div
                          id={block.id}
                          className="mt-10 mb-5 scroll-mt-28 border-l-[4px] border-[#d91e26] px-5 py-3"
                          style={{ backgroundColor: "var(--paper-surface)" }}
                        >
                          <h3
                            className={`font-magazine leading-[1.32] font-bold ${scale.h3Class}`}
                            style={{ color: "var(--ink-primary)" }}
                          >
                            {block.text}
                          </h3>
                        </div>
                      ))}

                    {/* 3. Highlighted Subheading */}
                    {block.type === "subheading" && (
                      <div
                        className="mt-10 mb-5 border-l-[4px] border-[#d91e26] px-5 py-3"
                        style={{ backgroundColor: "var(--paper-surface)" }}
                      >
                        <h3
                          className={`font-magazine leading-[1.32] font-bold ${scale.h3Class}`}
                          style={{ color: "var(--ink-primary)" }}
                        >
                          {block.text}
                        </h3>
                      </div>
                    )}

                    {/* 4. High-Contrast Fact-Sheet Table */}
                    {block.type === "table" && (
                      <div
                        className="my-10 overflow-x-auto border shadow-sm"
                        style={{
                          borderColor: "var(--hairline-strong)",
                          backgroundColor: "var(--paper-surface)",
                        }}
                      >
                        <table className="w-full min-w-[460px] border-collapse text-left">
                          {block.headers.length > 0 && (
                            <thead>
                              <tr className="bg-[#0e0e11] text-[#f5f2eb]">
                                {block.headers.map((head, hIdx) => (
                                  <th
                                    key={hIdx}
                                    className="border-b-2 border-[#d91e26] px-6 py-4 text-lg font-bold sm:text-xl"
                                  >
                                    {renderInlineFormatting(head)}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                          )}
                          <tbody
                            className="divide-y"
                            style={{ borderColor: "var(--hairline)" }}
                          >
                            {block.rows.map((row, rIdx) => (
                              <tr
                                key={rIdx}
                                className="even:bg-black/[0.03]"
                                style={{ borderColor: "var(--hairline)" }}
                              >
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-6 py-4 text-lg leading-relaxed sm:text-[19px] ${
                                      cIdx === 0 && block.headers.length === 0
                                        ? "w-[36%] font-bold"
                                        : ""
                                    }`}
                                    style={{
                                      color:
                                        cIdx === 0 && block.headers.length === 0
                                          ? "var(--ink-primary)"
                                          : "var(--ink-secondary)",
                                    }}
                                  >
                                    {renderInlineFormatting(cell)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* 5. Bold Editorial Blockquote Callout */}
                    {block.type === "quote" && (
                      <blockquote className="relative my-10 overflow-hidden border border-white/12 border-l-[5px] border-l-[#d91e26] bg-[#0e0e11] px-7 py-7 text-[#f5f2eb] sm:px-9 sm:py-8">
                        <span
                          aria-hidden="true"
                          className="font-magazine pointer-events-none absolute -top-5 right-6 text-[110px] leading-none font-bold text-[#d91e26]/18 select-none"
                        >
                          “
                        </span>
                        <div className="font-ui mb-2.5 flex items-center gap-2 text-[11px] font-extrabold tracking-[0.24em] text-[#ff4d52] uppercase">
                          <span className="h-2 w-2 bg-[#d91e26]" />
                          <span>EDITORIAL HIGHLIGHT</span>
                        </div>
                        <p className="font-tiro relative z-10 text-xl leading-[1.6] font-medium text-white italic sm:text-2xl xl:text-[27px]">
                          “{renderInlineFormatting(block.text)}”
                        </p>
                      </blockquote>
                    )}

                    {/* 6. Highlighted Bullet Takeaways Card */}
                    {block.type === "ul" && (
                      <div
                        className="my-8 border border-l-[4px] border-l-[#d91e26] p-6 sm:p-7"
                        style={{
                          backgroundColor: "var(--paper-surface)",
                          borderColor: "var(--hairline)",
                          borderLeftColor: "#d91e26",
                        }}
                      >
                        <ul
                          className={`space-y-4 ${scale.bodyClass}`}
                          style={{ color: "var(--ink-primary)" }}
                        >
                          {block.items.map((item, liIdx) => (
                            <li key={liIdx} className="flex items-start gap-4">
                              <span className="mt-3.5 h-2 w-2 shrink-0 bg-[#d91e26]" />
                              <span>{renderInlineFormatting(item)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* 7. Highlighted Numbered Steps Card */}
                    {block.type === "ol" && (
                      <div
                        className="my-8 border border-l-[4px] border-l-[#d91e26] p-6 sm:p-7"
                        style={{
                          backgroundColor: "var(--paper-surface)",
                          borderColor: "var(--hairline)",
                          borderLeftColor: "#d91e26",
                        }}
                      >
                        <ol
                          className={`space-y-4 ${scale.bodyClass}`}
                          style={{ color: "var(--ink-primary)" }}
                        >
                          {block.items.map((item, liIdx) => (
                            <li key={liIdx} className="flex items-start gap-4">
                              <span className="font-magazine mt-0.5 shrink-0 text-xl font-bold text-[#d91e26] sm:text-2xl">
                                {String(liIdx + 1).padStart(2, "0")}.
                              </span>
                              <span>{renderInlineFormatting(item)}</span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}

                    {/* 8. Crisp Section Break */}
                    {block.type === "hr" && (
                      <div className="my-10 flex items-center gap-3">
                        <span
                          className="h-[1px] flex-1"
                          style={{ backgroundColor: "var(--hairline)" }}
                        />
                        <span className="h-2 w-2 bg-[#d91e26]" />
                        <span
                          className="h-[1px] flex-1"
                          style={{ backgroundColor: "var(--hairline)" }}
                        />
                      </div>
                    )}

                    {/* 9. Crisp Large Editorial Paragraph */}
                    {block.type === "paragraph" && (
                      <p
                        className={`mb-7 ${scale.bodyClass}`}
                        style={{ color: "var(--ink-primary)" }}
                      >
                        {renderInlineFormatting(block.text)}
                      </p>
                    )}

                    {/* High-Contrast Dark Mid-Article Key Quote Callout */}
                    {showMidQuoteHere && (
                      <aside className="relative my-11 overflow-hidden border border-white/12 border-l-[5px] border-l-[#d91e26] bg-[#0e0e11] px-7 py-7 text-[#f5f2eb] shadow-[0_20px_48px_-22px_rgba(0,0,0,0.65)] sm:px-9 sm:py-8">
                        <span
                          aria-hidden="true"
                          className="font-magazine pointer-events-none absolute -top-5 right-6 text-[115px] leading-none font-bold text-[#d91e26]/18 select-none"
                        >
                          “
                        </span>
                        <div className="font-ui mb-3 flex items-center gap-2 text-[11px] font-extrabold tracking-[0.24em] text-[#ff4d52] uppercase">
                          <span className="h-2 w-2 bg-[#d91e26]" />
                          <span>KEY QUOTE</span>
                        </div>
                        <p className="font-tiro relative z-10 text-xl leading-[1.6] font-medium text-white italic sm:text-2xl xl:text-[27px]">
                          “{keyStatement}”
                        </p>
                      </aside>
                    )}
                  </div>
                );
              })}

              {/* End-of-Story Editorial Sign-Off */}
              <div
                className="mt-14 flex flex-wrap items-center justify-between gap-5 border-t border-b py-6"
                style={{ borderColor: "var(--hairline-strong)" }}
              >
                <div className="font-ui flex flex-wrap items-center gap-3 text-xs font-extrabold tracking-[0.18em] uppercase">
                  <span style={{ color: "var(--ink-muted)" }}>FILED UNDER:</span>
                  <Link
                    href={`/${article.category.toLowerCase()}`}
                    className="bg-[#d91e26] px-4 py-1.5 text-white transition hover:bg-[#ef2b33]"
                  >
                    {getDeskLabel(article.category)}
                  </Link>
                  <span
                    className="border px-4 py-1.5"
                    style={{ borderColor: "var(--hairline-strong)" }}
                  >
                    NEW DELHI EDITION
                  </span>
                </div>

                <Link
                  href={`/${article.category.toLowerCase()}`}
                  className="font-ui inline-flex items-center gap-2 text-xs font-extrabold tracking-[0.18em] uppercase transition hover:text-[#d91e26]"
                >
                  <span>MORE IN {getDeskLabel(article.category)}</span>
                  <ArrowRight className="h-4 w-4 text-[#d91e26]" />
                </Link>
              </div>
            </div>
          </div>

          {/* ---------- RIGHT 4 COLS: LARGE READABLE STICKY RAIL ---------- */}
          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-28">
              {/* 1. Dark Obsidian Reading Progress & Text Size Console */}
              <div className="border border-white/15 bg-[#0e0e11] p-6 text-[#f5f2eb]">
                <div className="font-ui flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-extrabold tracking-[0.2em] text-white/55 uppercase">
                      PROGRESS
                    </div>
                    <div className="font-magazine mt-1 text-3xl leading-none font-bold text-[#ff4d52]">
                      {String(readProgress).padStart(2, "0")}%
                    </div>
                  </div>

                  <div className="flex items-center border border-white/20">
                    <button
                      type="button"
                      onClick={() => stepFont(-1)}
                      disabled={fontSize === "sm"}
                      aria-label="Decrease text size"
                      className="flex h-9 w-9 items-center justify-center text-white transition hover:bg-[#d91e26] disabled:opacity-30"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[60px] border-x border-white/20 px-2.5 text-center text-[11px] font-extrabold tracking-[0.16em]">
                      {scale.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepFont(1)}
                      disabled={fontSize === "lg"}
                      aria-label="Increase text size"
                      className="flex h-9 w-9 items-center justify-center text-white transition hover:bg-[#d91e26] disabled:opacity-30"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 h-1.5 w-full bg-white/12">
                  <div
                    className="h-full bg-[#d91e26] transition-[width] duration-150"
                    style={{ width: `${readProgress}%` }}
                  />
                </div>
              </div>

              {/* 2. AT A GLANCE (Readable Summary Slab) */}
              {article.summary && (
                <div
                  className="hidden border border-l-[4px] border-l-[#d91e26] p-6 lg:block"
                  style={{
                    backgroundColor: "var(--paper-surface)",
                    borderColor: "var(--hairline)",
                    borderLeftColor: "#d91e26",
                  }}
                >
                  <div className="font-ui flex items-center gap-2 text-xs font-extrabold tracking-[0.22em] text-[#d91e26] uppercase">
                    <span className="h-2 w-2 bg-[#d91e26]" />
                    <span>AT A GLANCE</span>
                  </div>
                  <p
                    className="font-tiro mt-3 text-[17px] leading-[1.8]"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {article.summary}
                  </p>
                </div>
              )}

              {/* 3. AUTO-GENERATED SECTION INDEX (IN THIS REPORT) */}
              {tocItems.length >= 2 && (
                <div
                  className="border p-6"
                  style={{
                    backgroundColor: "var(--paper-surface)",
                    borderColor: "var(--hairline)",
                  }}
                >
                  <div
                    className="font-ui mb-4 flex items-center gap-2 border-b pb-3.5 text-xs font-extrabold tracking-[0.22em] uppercase"
                    style={{ borderColor: "var(--hairline-strong)" }}
                  >
                    <List className="h-4 w-4 text-[#d91e26]" />
                    <span>IN THIS REPORT</span>
                  </div>

                  <nav className="space-y-1.5">
                    {tocItems.map((item) => {
                      const isActive = activeSecId === item.id;
                      return (
                        <a
                          key={item.id}
                          href={`#${item.id}`}
                          className={`group flex items-baseline gap-3.5 border-l-[3px] py-2 pl-3.5 text-base transition-colors ${
                            isActive
                              ? "border-[#d91e26] font-bold"
                              : "border-transparent hover:border-[#d91e26]/40"
                          }`}
                          style={{
                            color: isActive
                              ? "var(--ink-primary)"
                              : "var(--ink-secondary)",
                          }}
                        >
                          <span
                            className="font-magazine shrink-0 text-lg leading-none font-bold"
                            style={{
                              color: isActive ? "#d91e26" : "var(--ink-muted)",
                            }}
                          >
                            {String(item.sectionNum).padStart(2, "0")}
                          </span>
                          <span className="font-tiro line-clamp-2 leading-snug">
                            {item.text}
                          </span>
                        </a>
                      );
                    })}
                  </nav>
                </div>
              )}

              {/* 4. READ NEXT (Larger Thumbnails & Readable Titles) */}
              {sidebarStories.length > 0 && (
                <div
                  className="border p-6"
                  style={{
                    backgroundColor: "var(--paper-surface)",
                    borderColor: "var(--hairline)",
                  }}
                >
                  <div
                    className="font-ui mb-5 flex items-center justify-between border-b pb-3.5 text-xs font-extrabold tracking-[0.22em] uppercase"
                    style={{ borderColor: "var(--hairline-strong)" }}
                  >
                    <span className="flex items-center gap-2">
                      <span className="h-2 w-2 bg-[#d91e26]" />
                      READ NEXT
                    </span>
                    <Link
                      href="/latest"
                      className="transition hover:text-[#d91e26]"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      ALL →
                    </Link>
                  </div>

                  <div
                    className="divide-y"
                    style={{ borderColor: "var(--hairline)" }}
                  >
                    {sidebarStories.slice(0, 4).map((item, idx) => (
                      <article
                        key={item.id}
                        className={`group ${idx === 0 ? "pb-5" : "py-5"} last:pb-0`}
                        style={{ borderColor: "var(--hairline)" }}
                      >
                        <Link
                          href={`/${item.category.toLowerCase()}/${item.slug}`}
                          className="flex items-start gap-4"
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
                            <div
                              className="font-ui text-[10px] font-extrabold tracking-[0.18em] uppercase"
                              style={{ color: "var(--brand-red)" }}
                            >
                              {getDeskLabel(item.category)}
                            </div>
                            <h3 className="editorial-hover font-magazine mt-1 line-clamp-2 text-lg leading-snug font-bold">
                              {item.title}
                            </h3>
                          </div>
                        </Link>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {/* ================= 3. RELATED REPORTS STRIP ================= */}
      {relatedArticles.length > 0 && (
        <section
          className="w-full border-t"
          style={{
            backgroundColor: "var(--obsidian-bg)",
            borderColor: "var(--hairline)",
            color: "#f5f2eb",
          }}
        >
          <div className="mx-auto max-w-[1520px] px-5 py-16 sm:px-8 lg:px-12">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <div className="font-ui flex items-center gap-2.5 text-[11px] font-extrabold tracking-[0.24em] text-[#ff4d52] uppercase">
                  <span className="h-2 w-2 bg-[#d91e26]" />
                  <span>CONTINUE READING</span>
                </div>
                <h2 className="font-magazine mt-2 text-3xl leading-none font-bold text-white uppercase sm:text-4xl">
                  RELATED DISPATCHES<span className="text-[#d91e26]">.</span>
                </h2>
              </div>

              <Link
                href="/latest"
                className="font-ui inline-flex items-center gap-2 border border-white/25 px-5 py-2.5 text-[11px] font-extrabold tracking-[0.18em] text-white uppercase transition hover:border-[#d91e26] hover:bg-[#d91e26]"
              >
                <span>ALL STORIES</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
              {relatedArticles.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between border border-white/12 bg-[#111113] transition hover:border-[#d91e26]"
                >
                  <Link
                    href={`/${item.category.toLowerCase()}/${item.slug}`}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                        <img
                          src={cropImg(
                            item.imageUrl,
                            "c_fill,g_auto,f_auto,q_auto:good,w_800,h_450"
                          )}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                        <span className="font-ui absolute top-3.5 left-3.5 bg-[#d91e26] px-3 py-1 text-[10px] font-extrabold tracking-[0.18em] text-white uppercase">
                          {getDeskLabel(item.category)}
                        </span>
                      </div>

                      <div className="p-6">
                        <h3 className="font-magazine line-clamp-2 text-xl leading-snug font-bold text-white group-hover:text-[#ff4d52] sm:text-2xl">
                          {item.title}
                        </h3>

                        {item.hindiSubline && (
                          <p className="font-tiro mt-2.5 line-clamp-2 text-base leading-relaxed text-white/75">
                            {item.hindiSubline}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="font-ui flex items-center justify-between border-t border-white/10 px-6 py-4 text-[10px] font-bold tracking-[0.18em] text-white/55 uppercase">
                      <span>{item.readTime || "3 MIN READ"}</span>
                      <span className="inline-flex items-center gap-1 text-white group-hover:text-[#ff4d52]">
                        READ <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}