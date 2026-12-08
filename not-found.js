import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import MagazineFooter from "@/components/MagazineFooter";

export default function NotFound() {
  return (
    <div
      className="flex min-h-screen w-full flex-col"
      style={{
        backgroundColor: "var(--paper-bg)",
        color: "var(--ink-primary)",
      }}
    >
      <SiteHeader />

      <main className="flex flex-1 items-center justify-center px-5 py-24 sm:px-8">
        <div className="max-w-2xl text-center">
          <div className="font-ui inline-flex items-center gap-2 bg-[#d91e26] px-4 py-1.5 text-[11px] font-extrabold tracking-[0.24em] text-white uppercase">
            <span>ERROR 404</span>
            <span className="opacity-60">•</span>
            <span>DISPATCH NOT FOUND</span>
          </div>

          <h1
            className="font-magazine mt-6 leading-[0.95] font-bold uppercase"
            style={{ fontSize: "clamp(3rem, 7vw, 6.5rem)" }}
          >
            PAGE MISSING<span className="text-[#d91e26]">.</span>
          </h1>

          <p
            className="font-ui mx-auto mt-5 max-w-lg text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--ink-secondary)" }}
          >
            The report or desk page you requested may have been moved, archived,
            or typed with an incorrect link.
          </p>

          <div className="font-ui mt-9 flex flex-wrap items-center justify-center gap-4 text-xs font-extrabold tracking-[0.2em] uppercase">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#d91e26] px-6 py-3.5 text-white transition hover:bg-[#ef2b33]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>BACK TO FRONT PAGE</span>
            </Link>

            <Link
              href="/latest"
              className="inline-flex items-center gap-2 border px-6 py-3.5 transition hover:border-[#d91e26] hover:bg-[#d91e26] hover:text-white"
              style={{ borderColor: "var(--hairline-strong)" }}
            >
              <span>LATEST STORIES</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>

      <MagazineFooter />
    </div>
  );
}