"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Moon, Search, Sun, X } from "lucide-react";
import { CATEGORIES } from "@/data/sampleNews";

const NAV_DESKS = CATEGORIES.filter((c) => c !== "HOME");

const DESK_LABELS = {
  HOME: "FRONT PAGE",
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

export default function SiteHeader({ activeCategory = "" }) {
  const router = useRouter();
  const [theme, setTheme] = useState("dark");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [todayDate, setTodayDate] = useState("");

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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/latest?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setSearchQuery("");
  };

  const activeUpper = String(activeCategory || "").toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/12 bg-[#080809]/92 text-[#f5f2eb] backdrop-blur-md">
      {/* Top Utility & Dateline Bar */}
      <div className="font-ui flex w-full items-center justify-between border-b border-white/10 px-5 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase sm:px-8 lg:px-14 xl:px-16">
        <div className="flex items-center gap-3 text-white/75">
          <span className="inline-block h-2 w-2 rounded-full bg-[#d91e26]" />
          <span>{todayDate || "NEW DELHI EDITION"}</span>
          <span className="hidden opacity-35 sm:inline">|</span>
          <span className="hidden text-white/55 sm:inline">
            NEW DELHI • INDEPENDENT PRESS
          </span>
        </div>

        <div className="flex items-center gap-5">
          <button
            type="button"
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
            type="button"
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

      {/* Main Brand + Pipe-Divided Navigation */}
      <div className="flex w-full flex-col justify-between gap-3 px-5 py-3.5 sm:px-8 lg:flex-row lg:items-center lg:px-14 xl:px-16">
        <Link href="/" className="group flex items-baseline gap-2.5">
          <span className="font-magazine text-2xl leading-none font-bold tracking-[0.04em] text-white uppercase sm:text-3xl">
            THE INDIAN NEWSPAPER
            <span className="text-[#d91e26]">.</span>
          </span>
        </Link>

        <nav
          className="no-scrollbar font-ui flex items-center overflow-x-auto"
          aria-label="News sections"
        >
          <div className="flex shrink-0 items-center">
            <Link
              href="/"
              className="relative px-3.5 py-1.5 text-xs font-bold tracking-[0.16em] text-white/75 uppercase transition-colors hover:text-white sm:text-[13px] xl:px-4"
            >
              FRONT PAGE
            </Link>
          </div>

          {NAV_DESKS.map((desk) => {
            const isActive = activeUpper === desk;
            return (
              <div key={desk} className="flex shrink-0 items-center">
                <span
                  aria-hidden="true"
                  className="h-3.5 w-[1px] bg-white/20"
                />
                <Link
                  href={`/${desk.toLowerCase()}`}
                  className={`relative px-3.5 py-1.5 text-xs font-bold tracking-[0.16em] uppercase transition-colors sm:text-[13px] xl:px-4 ${
                    isActive ? "text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  {getDeskLabel(desk)}
                  {isActive && (
                    <span className="absolute right-3.5 -bottom-1.5 left-3.5 h-[2.5px] bg-[#d91e26] xl:right-4 xl:left-4" />
                  )}
                </Link>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Expandable Search Drawer */}
      {searchOpen && (
        <form
          onSubmit={handleSearchSubmit}
          className="border-t border-white/12 bg-[#0b0b0c] px-5 py-3.5 sm:px-8 lg:px-14 xl:px-16"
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
  );
}