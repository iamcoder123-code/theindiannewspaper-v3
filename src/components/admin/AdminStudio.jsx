"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ClipboardPaste,
  Copy,
  Edit3,
  FileText,
  ImagePlus,
  Loader2,
  LogOut,
  Quote,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  AI_WRITER_PROMPT_TEMPLATE,
  DESK_CATEGORIES,
  hasSmartArticleTags,
  parseSmartArticleDraft,
} from "@/lib/smartArticleParser";
import { extractQuotedHighlight } from "@/lib/quoteExtractor";

function cropImg(url, transform) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  return url.replace("/upload/", `/upload/${transform}/`);
}

function getWordStats(text = "") {
  const words = String(text).trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return { words, mins };
}

const EMPTY_FORM = {
  id: null,
  title: "",
  category: "DAILY",
  hindiSubline: "",
  summary: "",
  content: "",
  imageUrl: "",
  imagePublicId: "",
  adminName: "SANDEEP SINGH",
  role: "CHIEF EDITOR",
  status: "published",
  isDailyTop: true,
  isInFocus: false,
  slug: "",
};

export default function AdminStudio({
  initialArticles = [],
  editorUsername = "admin",
}) {
  const router = useRouter();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("compose");
  const [articles, setArticles] = useState(initialArticles);
  const [form, setForm] = useState(EMPTY_FORM);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [bannerMsg, setBannerMsg] = useState(null); // { type: 'error' | 'success', text: string }
  const [autoParseReport, setAutoParseReport] = useState(null); // { items: string[], snapshot: form }
  const [promptCopied, setPromptCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Archive filters
  const [archiveQuery, setArchiveQuery] = useState("");
  const [archiveCategory, setArchiveCategory] = useState("ALL");

  const { words, mins } = useMemo(
    () => getWordStats(form.content),
    [form.content]
  );

  const { quote: liveQuote, isQuoted: hasLiveQuote } = useMemo(
    () => extractQuotedHighlight(form.content, form.summary),
    [form.content, form.summary]
  );

  const filteredArchive = useMemo(() => {
    const q = archiveQuery.trim().toLowerCase();
    return articles.filter((item) => {
      const catMatch =
        archiveCategory === "ALL" ||
        String(item.category).toUpperCase() === archiveCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return `${item.title || ""} ${item.hindiSubline || ""} ${
        item.category || ""
      }`
        .toLowerCase()
        .includes(q);
    });
  }, [articles, archiveQuery, archiveCategory]);

  /* ================= SMART AI AUTO-PARSER ENGINE ================= */
  const runSmartParse = (rawText, sourceForm = form) => {
    const result = parseSmartArticleDraft(rawText);
    if (!result.hasMatches) return false;

    const snapshot = { ...sourceForm };
    const reportItems = [];
    const nextForm = {
      ...sourceForm,
      content: result.cleanContent,
    };

    if (result.title) {
      nextForm.title = result.title;
      reportItems.push("TITLE");
    }
    if (result.category?.desk) {
      nextForm.category = result.category.desk;
      reportItems.push(
        result.category.mapped
          ? `CATEGORY: ${result.category.raw} → ${result.category.desk}`
          : `CATEGORY: ${result.category.desk}`
      );
    }
    if (result.hindiSubline) {
      nextForm.hindiSubline = result.hindiSubline;
      reportItems.push("SUBLINE");
    }
    if (result.summary) {
      nextForm.summary = result.summary;
      reportItems.push("SUMMARY");
    }

    setForm(nextForm);
    setAutoParseReport({ items: reportItems, snapshot });
    setBannerMsg(null);
    return true;
  };

  const handleContentPaste = (e) => {
    const pasted = e.clipboardData?.getData("text") || "";
    if (!pasted || !hasSmartArticleTags(pasted)) return;

    e.preventDefault();
    const target = e.currentTarget;
    const start = target.selectionStart ?? form.content.length;
    const end = target.selectionEnd ?? form.content.length;
    const merged =
      form.content.slice(0, start) + pasted + form.content.slice(end);

    runSmartParse(merged, form);
  };

  const handleClipboardSmartPaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setBannerMsg({
          type: "error",
          text: "Clipboard khali hai — pehle AI se likha article copy karo.",
        });
        return;
      }

      const parsed = runSmartParse(text, form);
      if (!parsed) {
        setForm((prev) => ({ ...prev, content: text.trim() }));
        setBannerMsg({
          type: "success",
          text: "Text content box me paste ho gaya (koi smart tag nahi mila).",
        });
      }
    } catch {
      setBannerMsg({
        type: "error",
        text: "Browser clipboard permission block hai — seedha Content box me Ctrl + V karo, auto-detect chal jayega.",
      });
    }
  };

  const handleUndoAutoParse = () => {
    if (!autoParseReport?.snapshot) return;
    setForm(autoParseReport.snapshot);
    setAutoParseReport(null);
  };

  const handleCopyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(AI_WRITER_PROMPT_TEMPLATE);
      setPromptCopied(true);
      setTimeout(() => setPromptCopied(false), 2600);
    } catch {
      setBannerMsg({
        type: "error",
        text: "Clipboard copy failed — browser permission check karo.",
      });
    }
  };

  /* ================= CLOUDINARY IMAGE UPLOADER ================= */
  const uploadBannerFile = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setBannerMsg({
        type: "error",
        text: "Image 5 MB se badi hai — chhoti file select karo.",
      });
      return;
    }

    setUploading(true);
    setBannerMsg(null);

    const tryUpload = async (fieldName) => {
      const fd = new FormData();
      fd.append(fieldName, file);
      return await fetch("/api/upload", { method: "POST", body: fd });
    };

    try {
      let res = await tryUpload("file");
      if (res.status === 400) {
        res = await tryUpload("image");
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Image upload failed.");
      }

      const uploadedUrl =
        data.url || data.imageUrl || data.secure_url || data.image?.url || "";
      const uploadedPid =
        data.publicId || data.imagePublicId || data.public_id || "";

      if (!uploadedUrl) {
        throw new Error("Upload succeeded but image URL missing.");
      }

      setForm((prev) => ({
        ...prev,
        imageUrl: uploadedUrl,
        imagePublicId: uploadedPid,
      }));
    } catch (err) {
      setBannerMsg({
        type: "error",
        text: err.message || "Banner upload failed.",
      });
    } finally {
      setUploading(false);
    }
  };

  /* ================= PUBLISH / UPDATE ARTICLE ================= */
  const handleSubmitArticle = async (targetStatus = form.status) => {
    if (
      !form.title.trim() ||
      !form.summary.trim() ||
      !form.content.trim() ||
      !form.imageUrl.trim()
    ) {
      setBannerMsg({
        type: "error",
        text: "Headline, Summary, Article Content aur Cover Image — chaaron required hain.",
      });
      return;
    }

    setSubmitting(true);
    setBannerMsg(null);

    const payload = {
      title: form.title.trim(),
      category: form.category,
      hindiSubline: form.hindiSubline.trim(),
      summary: form.summary.trim(),
      content: form.content.trim(),
      imageUrl: form.imageUrl.trim(),
      imagePublicId: form.imagePublicId || "",
      adminName: form.adminName.trim() || "SANDEEP SINGH",
      role: form.role.trim() || "CHIEF EDITOR",
      status: targetStatus,
      isDailyTop: form.isDailyTop,
      isInFocus: form.isInFocus,
      ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
    };

    try {
      const isEditing = Boolean(form.id);
      const endpoint = isEditing
        ? `/api/articles/${form.id}`
        : "/api/articles";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save article.");
      }

      const saved = data.article || data;
      const normalized = {
        ...saved,
        id: saved.id || saved._id,
      };

      if (isEditing) {
        setArticles((prev) =>
          prev.map((a) => ((a.id || a._id) === form.id ? normalized : a))
        );
      } else {
        setArticles((prev) => [normalized, ...prev]);
      }

      setForm(EMPTY_FORM);
      setAutoParseReport(null);
      setBannerMsg({
        type: "success",
        text: isEditing
          ? "Article successfully update ho gaya!"
          : targetStatus === "draft"
            ? "Draft archive me save ho gaya!"
            : "News article live publish ho gaya!",
      });
      router.refresh();
    } catch (err) {
      setBannerMsg({
        type: "error",
        text: err.message || "Publish failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= EDIT / DELETE / LOGOUT ================= */
  const handleEditFromArchive = (art) => {
    setForm({
      id: art.id || art._id,
      title: art.title || "",
      category: String(art.category || "DAILY").toUpperCase(),
      hindiSubline: art.hindiSubline || "",
      summary: art.summary || "",
      content: art.content || "",
      imageUrl: art.imageUrl || "",
      imagePublicId: art.imagePublicId || "",
      adminName: art.adminName || "SANDEEP SINGH",
      role: art.role || "CHIEF EDITOR",
      status: art.status || "published",
      isDailyTop: art.isDailyTop !== false,
      isInFocus: Boolean(art.isInFocus),
      slug: art.slug || "",
    });
    setAutoParseReport(null);
    setBannerMsg(null);
    setActiveTab("compose");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteArticle = async (id) => {
    if (!window.confirm("Kya aap pakka is article ko delete karna chahte hain?")) {
      return;
    }
    setDeletingId(id);
    try {
      const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Delete failed.");
      }
      setArticles((prev) => prev.filter((a) => (a.id || a._id) !== id));
      if (form.id === id) setForm(EMPTY_FORM);
      router.refresh();
    } catch (err) {
      setBannerMsg({
        type: "error",
        text: err.message || "Failed to delete article.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = async () => {
    try {
      let res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.status === 404 || res.status === 405) {
        await fetch("/api/auth", { method: "DELETE" });
      }
    } finally {
      router.refresh();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#070708] text-[#f5f2eb]">
      {/* ================= 1. FLAGSHIP OBSIDIAN COMMAND HEADER ================= */}
      <header className="sticky top-0 z-40 w-full border-b border-white/12 bg-[#09090b]/95 backdrop-blur-md">
        <div className="h-[3px] w-full bg-[#d91e26]" />

        <div className="flex w-full flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          {/* Left: Masthead + Studio Pill */}
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/" className="font-magazine text-xl font-bold tracking-[0.04em] text-white uppercase sm:text-2xl">
              THE INDIAN NEWSPAPER<span className="text-[#d91e26]">.</span>
            </Link>

            <span className="font-ui inline-flex items-center gap-2 bg-[#d91e26] px-3 py-1 text-[10px] font-extrabold tracking-[0.22em] text-white uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              EDITORIAL STUDIO
            </span>

            <span className="font-ui hidden text-[11px] font-bold tracking-[0.16em] text-white/45 uppercase md:inline">
              EDITOR: {editorUsername}
            </span>
          </div>

          {/* Right: Copy AI Prompt + Live Site + Sign Out */}
          <div className="font-ui flex flex-wrap items-center gap-2.5 text-[10px] font-extrabold tracking-[0.18em] uppercase">
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-2 border border-white/20 bg-white/[0.04] px-3.5 py-2 text-white transition hover:border-[#d91e26] hover:bg-[#d91e26]"
            >
              {promptCopied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>PROMPT COPIED</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#ff4d52]" />
                  <span>COPY AI PROMPT</span>
                </>
              )}
            </button>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 text-white/85 transition hover:border-white hover:text-white"
            >
              <span>LIVE SITE</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#d91e26]" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-white/15 px-3.5 py-2 text-white/65 transition hover:border-[#d91e26] hover:text-[#ff4d52]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">SIGN OUT</span>
            </button>
          </div>
        </div>

        {/* Navigation Tab Bar */}
        <div className="font-ui flex w-full items-center justify-between border-t border-white/10 px-5 sm:px-8 lg:px-12">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("compose")}
              className={`relative flex items-center gap-2 px-5 py-3.5 text-[11px] font-extrabold tracking-[0.2em] uppercase transition ${
                activeTab === "compose"
                  ? "text-white"
                  : "text-white/50 hover:text-white"
              }`}
            >
              <FileText className="h-3.5 w-3.5 text-[#d91e26]" />
              <span>{form.id ? "EDITING DISPATCH" : "NEW DISPATCH"}</span>
              {activeTab === "compose" && (
                <span className="absolute right-0 bottom-0 left-0 h-[2.5px] bg-[#d91e26]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("archive")}
              className={`relative flex items-center gap-2 px-5 py-3.5 text-[11px] font-extrabold tracking-[0.2em] uppercase transition ${
                activeTab === "archive"
                  ? "text-white"
                  : "text-white/50 hover:text-white"
              }`}
            >
              <span>ARCHIVE ({articles.length})</span>
              {activeTab === "archive" && (
                <span className="absolute right-0 bottom-0 left-0 h-[2.5px] bg-[#d91e26]" />
              )}
            </button>
          </div>

          {form.id && activeTab === "compose" && (
            <button
              type="button"
              onClick={() => {
                setForm(EMPTY_FORM);
                setAutoParseReport(null);
              }}
              className="text-[10px] font-extrabold tracking-[0.18em] text-[#ff4d52] uppercase hover:underline"
            >
              + SWITCH TO NEW ARTICLE
            </button>
          )}
        </div>
      </header>

      {/* ================= 2. MAIN WORKSPACE CONTAINER ================= */}
      <main className="w-full px-5 py-8 sm:px-8 lg:px-12">
        {/* Global Status / Error Banner */}
        {bannerMsg && (
          <div
            className={`font-ui mb-6 flex items-center justify-between gap-4 border px-5 py-3.5 text-xs font-bold tracking-[0.12em] ${
              bannerMsg.type === "error"
                ? "border-[#d91e26] bg-[#d91e26]/12 text-[#ff9da1]"
                : "border-emerald-500/60 bg-emerald-500/12 text-emerald-300"
            }`}
          >
            <span>{bannerMsg.text}</span>
            <button
              type="button"
              onClick={() => setBannerMsg(null)}
              className="text-[10px] font-extrabold tracking-[0.2em] uppercase opacity-80 hover:opacity-100"
            >
              DISMISS
            </button>
          </div>
        )}

        {/* Smart Auto-Parse Detection Notification Bar */}
        {autoParseReport && activeTab === "compose" && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border border-[#d91e26]/60 bg-[#140c0d] px-5 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-ui inline-flex items-center gap-1.5 bg-[#d91e26] px-2.5 py-1 text-[10px] font-extrabold tracking-[0.2em] text-white uppercase">
                <Sparkles className="h-3 w-3" />
                AUTO-FILLED
              </span>
              <div className="font-ui flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-white/90 uppercase">
                {autoParseReport.items.map((item) => (
                  <span
                    key={item}
                    className="border border-white/15 bg-white/[0.05] px-2.5 py-1"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="font-ui flex items-center gap-3 text-[10px] font-extrabold tracking-[0.18em] uppercase">
              <button
                type="button"
                onClick={handleUndoAutoParse}
                className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-white/80 transition hover:border-white hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>UNDO</span>
              </button>
              <button
                type="button"
                onClick={() => setAutoParseReport(null)}
                aria-label="Close notice"
                className="text-white/50 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= TAB 1: COMPOSE DISPATCH ================= */}
        {activeTab === "compose" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* ---------- LEFT 8 COLS: SMART WRITING & AUTO-EXTRACT WORKBENCH ---------- */}
            <div className="space-y-6 lg:col-span-8">
              {/* 1. SMART AI PASTE & FULL CONTENT BOX (FIRST FOR ZERO-FRICTION WORKFLOW) */}
              <section className="border border-white/15 bg-[#0d0d10]">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 bg-[#111115] px-6 py-4">
                  <div>
                    <div className="font-ui flex items-center gap-2 text-[11px] font-extrabold tracking-[0.22em] text-white uppercase">
                      <span className="h-2 w-2 bg-[#d91e26]" />
                      <span>FULL ARTICLE CONTENT — SMART AI PASTE</span>
                    </div>
                    <p className="font-ui mt-1 text-[11px] text-white/50">
                      Paste directly here: auto-detects{" "}
                      <code className="text-[#ff6b71]">&lt;title&gt;</code>,{" "}
                      <code className="text-[#ff6b71]">Category ... Category</code>,{" "}
                      <code className="text-[#ff6b71]">subline ... subline</code>,{" "}
                      <code className="text-[#ff6b71]">Summary ... Summary</code> &{" "}
                      <code className="text-[#ff6b71]">&quot;Quotes&quot;</code>
                    </p>
                  </div>

                  <div className="font-ui flex flex-wrap items-center gap-2.5">
                    <span className="border border-white/12 bg-black/50 px-3 py-1.5 text-[10px] font-extrabold tracking-[0.18em] text-white/70 uppercase">
                      {words} WORDS • {mins} MIN READ
                    </span>

                    <button
                      type="button"
                      onClick={handleClipboardSmartPaste}
                      className="inline-flex items-center gap-2 bg-[#d91e26] px-4 py-2 text-[10px] font-extrabold tracking-[0.18em] text-white uppercase transition hover:bg-[#ef2b33]"
                    >
                      <ClipboardPaste className="h-3.5 w-3.5" />
                      <span>PASTE AI DRAFT</span>
                    </button>

                    {hasSmartArticleTags(form.content) && (
                      <button
                        type="button"
                        onClick={() => runSmartParse(form.content, form)}
                        className="inline-flex items-center gap-1.5 border border-[#d91e26] px-3.5 py-2 text-[10px] font-extrabold tracking-[0.18em] text-[#ff4d52] uppercase transition hover:bg-[#d91e26] hover:text-white"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>EXTRACT TAGS</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  <textarea
                    rows={14}
                    value={form.content}
                    onPaste={handleContentPaste}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, content: e.target.value }))
                    }
                    placeholder={`Seedha AI ka poora article yahan Ctrl + V karo...\n\nExample:\n<title>यहाँ खबर की हेडलाइन</title>\nCategory Food Category\n\nआर्टिकल की शुरुआत... subline यहाँ सबलाइन टेक्स्ट subline और आगे की खबर...\nSummary यहाँ समरी टेक्स्ट Summary\n"यहाँ कोई दमदार कोट लिखें"`}
                    className="font-tiro w-full resize-y border border-white/12 bg-[#070709] p-5 text-base leading-[1.8] text-white placeholder-white/30 outline-none transition focus:border-[#d91e26] sm:text-lg"
                  />

                  {/* Live Detected Pull-Quote Preview */}
                  {hasLiveQuote && liveQuote && (
                    <div className="mt-4 flex items-start gap-3.5 border border-white/10 border-l-[3px] border-l-[#d91e26] bg-[#08080a] px-4 py-3.5">
                      <Quote className="mt-1 h-4 w-4 shrink-0 text-[#d91e26]" />
                      <div className="min-w-0 flex-1">
                        <div className="font-ui text-[10px] font-extrabold tracking-[0.2em] text-[#ff4d52] uppercase">
                          AUTO PULL-QUOTE DETECTED
                        </div>
                        <p className="font-tiro mt-1 text-sm text-white/90 italic sm:text-base">
                          “{liveQuote}”
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* 2. AUTO-FILLED & FULLY EDITABLE METADATA FIELDS */}
              <section className="border border-white/15 bg-[#0d0d10] p-6 sm:p-7">
                <div className="font-ui mb-6 flex items-center justify-between border-b border-white/12 pb-4 text-[11px] font-extrabold tracking-[0.22em] uppercase">
                  <span className="flex items-center gap-2 text-white">
                    <span className="h-2 w-2 bg-[#d91e26]" />
                    HEADLINE, DESK & SUMMARY (AUTO-FILLED • EDITABLE)
                  </span>
                  <span className="text-white/40">ALL FIELDS EDITABLE</span>
                </div>

                <div className="space-y-6">
                  {/* Headline */}
                  <div>
                    <label className="font-ui block text-[10px] font-extrabold tracking-[0.2em] text-white/60 uppercase">
                      HEADLINE *
                    </label>
                    <input
                      type="text"
                      value={form.title}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, title: e.target.value }))
                      }
                      placeholder="Headline auto-picks from <title>...</title> or type manually..."
                      className="font-magazine mt-2 w-full border border-white/15 bg-[#070709] px-4 py-3.5 text-xl font-bold text-white placeholder-white/30 outline-none transition focus:border-[#d91e26] sm:text-2xl"
                    />
                  </div>

                  {/* Clickable Desk Category Chips */}
                  <div>
                    <div className="font-ui flex items-center justify-between text-[10px] font-extrabold tracking-[0.2em] text-white/60 uppercase">
                      <span>DESK CATEGORY *</span>
                      <span className="text-[#ff4d52]">
                        SELECTED: {form.category}
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {DESK_CATEGORIES.map((desk) => {
                        const isSelected = form.category === desk;
                        return (
                          <button
                            key={desk}
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({ ...prev, category: desk }))
                            }
                            className={`font-ui border px-4 py-2 text-[11px] font-extrabold tracking-[0.18em] uppercase transition ${
                              isSelected
                                ? "border-[#d91e26] bg-[#d91e26] text-white"
                                : "border-white/15 bg-[#070709] text-white/65 hover:border-white/40 hover:text-white"
                            }`}
                          >
                            {desk}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Subline */}
                  <div>
                    <label className="font-ui block text-[10px] font-extrabold tracking-[0.2em] text-white/60 uppercase">
                      HINDI SUBLINE / DECK (OPTIONAL)
                    </label>
                    <input
                      type="text"
                      value={form.hindiSubline}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          hindiSubline: e.target.value,
                        }))
                      }
                      placeholder="Auto-picks from subline ... subline or type here..."
                      className="font-tiro mt-2 w-full border border-white/15 bg-[#070709] px-4 py-3 text-base text-white placeholder-white/30 outline-none transition focus:border-[#d91e26]"
                    />
                  </div>

                  {/* Summary */}
                  <div>
                    <label className="font-ui block text-[10px] font-extrabold tracking-[0.2em] text-white/60 uppercase">
                      SUMMARY / GOOGLE SNIPPET *
                    </label>
                    <textarea
                      rows={3}
                      value={form.summary}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          summary: e.target.value,
                        }))
                      }
                      placeholder="Auto-picks from Summary ... Summary or write a crisp 1-2 sentence overview..."
                      className="font-tiro mt-2 w-full resize-none border border-white/15 bg-[#070709] px-4 py-3 text-base leading-relaxed text-white placeholder-white/30 outline-none transition focus:border-[#d91e26]"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* ---------- RIGHT 4 COLS: STICKY MEDIA & PUBLISH CONSOLE ---------- */}
            <aside className="lg:col-span-4">
              <div className="space-y-6 lg:sticky lg:top-32">
                {/* 1. COVER BANNER UPLOADER (CLOUDINARY) */}
                <section className="border border-white/15 bg-[#0d0d10] p-6">
                  <div className="font-ui mb-4 flex items-center justify-between text-[10px] font-extrabold tracking-[0.22em] uppercase">
                    <span className="flex items-center gap-2 text-white">
                      <ImagePlus className="h-3.5 w-3.5 text-[#d91e26]" />
                      COVER BANNER (16:9) *
                    </span>
                    <span className="text-white/45">MAX 5 MB</span>
                  </div>

                  {/* Drag & Drop Zone */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) uploadBannerFile(file);
                    }}
                    className={`cursor-pointer border border-dashed p-6 text-center transition ${
                      isDragging
                        ? "border-[#d91e26] bg-[#d91e26]/10"
                        : "border-white/20 bg-[#070709] hover:border-[#d91e26]"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) uploadBannerFile(file);
                        e.target.value = "";
                      }}
                    />

                    {uploading ? (
                      <div className="font-ui flex flex-col items-center gap-2 py-2 text-xs font-bold tracking-[0.16em] text-[#ff4d52] uppercase">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span>UPLOADING TO CLOUDINARY...</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="h-5 w-5 text-[#d91e26]" />
                        <div className="font-ui text-xs font-extrabold tracking-[0.18em] text-white uppercase">
                          CLICK OR DROP 16:9 IMAGE
                        </div>
                        <div className="font-ui text-[11px] text-white/45">
                          Auto-crops to Hero 16:9 & Portrait 4:5 via Cloudinary
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Dual Crop Previews */}
                  {form.imageUrl && (
                    <div className="mt-4 grid grid-cols-12 gap-3">
                      <div className="col-span-7">
                        <div className="font-ui mb-1.5 text-[9px] font-extrabold tracking-[0.18em] text-white/50 uppercase">
                          HERO 16:9
                        </div>
                        <div className="aspect-[16/9] overflow-hidden border border-white/15 bg-black">
                          <img
                            src={cropImg(
                              form.imageUrl,
                              "c_fill,g_auto,f_auto,q_auto,w_640,h_360"
                            )}
                            alt="Hero preview"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>

                      <div className="col-span-5">
                        <div className="font-ui mb-1.5 text-[9px] font-extrabold tracking-[0.18em] text-white/50 uppercase">
                          CARD 4:5
                        </div>
                        <div className="aspect-[4/5] overflow-hidden border border-white/15 bg-black">
                          <img
                            src={cropImg(
                              form.imageUrl,
                              "c_fill,g_auto,f_auto,q_auto,w_400,h_500"
                            )}
                            alt="Portrait preview"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Direct Image URL Fallback */}
                  <div className="mt-4">
                    <label className="font-ui block text-[9px] font-extrabold tracking-[0.2em] text-white/45 uppercase">
                      OR IMAGE URL DIRECTLY
                    </label>
                    <input
                      type="url"
                      value={form.imageUrl}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          imageUrl: e.target.value,
                        }))
                      }
                      placeholder="https://res.cloudinary.com/..."
                      className="font-ui mt-1.5 w-full border border-white/15 bg-[#070709] px-3.5 py-2.5 text-xs text-white placeholder-white/30 outline-none focus:border-[#d91e26]"
                    />
                  </div>
                </section>

                {/* 2. PUBLISHING CONTROLS & ACTION BUTTONS */}
                <section className="border border-white/15 bg-[#0d0d10] p-6">
                  <div className="font-ui mb-5 border-b border-white/12 pb-3 text-[10px] font-extrabold tracking-[0.22em] text-white uppercase">
                    PUBLISHING CONTROLS
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="font-ui block text-[9px] font-extrabold tracking-[0.18em] text-white/50 uppercase">
                        BYLINE
                      </label>
                      <input
                        type="text"
                        value={form.adminName}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            adminName: e.target.value,
                          }))
                        }
                        className="font-ui mt-1.5 w-full border border-white/15 bg-[#070709] px-3 py-2.5 text-xs font-bold tracking-[0.1em] text-white uppercase outline-none focus:border-[#d91e26]"
                      />
                    </div>

                    <div>
                      <label className="font-ui block text-[9px] font-extrabold tracking-[0.18em] text-white/50 uppercase">
                        ROLE
                      </label>
                      <input
                        type="text"
                        value={form.role}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, role: e.target.value }))
                        }
                        className="font-ui mt-1.5 w-full border border-white/15 bg-[#070709] px-3 py-2.5 text-xs font-bold tracking-[0.1em] text-white uppercase outline-none focus:border-[#d91e26]"
                      />
                    </div>
                  </div>

                  {/* Optional Custom SEO URL Slug */}
                  <div className="mt-4">
                    <label className="font-ui block text-[9px] font-extrabold tracking-[0.18em] text-white/50 uppercase">
                      CUSTOM ENGLISH SLUG (OPTIONAL — AUTO GENERATED IF BLANK)
                    </label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, slug: e.target.value }))
                      }
                      placeholder="e.g. green-kiwi-benefits-nutrition"
                      className="font-ui mt-1.5 w-full border border-white/15 bg-[#070709] px-3 py-2.5 text-xs text-white placeholder-white/30 outline-none focus:border-[#d91e26]"
                    />
                  </div>

                  {/* Priority Flags */}
                  <div className="font-ui mt-5 flex items-center gap-5 text-[10px] font-extrabold tracking-[0.16em] text-white/75 uppercase">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.isDailyTop}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            isDailyTop: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 accent-[#d91e26]"
                      />
                      <span>DAILY TOP</span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={form.isInFocus}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            isInFocus: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 accent-[#d91e26]"
                      />
                      <span>IN FOCUS</span>
                    </label>
                  </div>

                  {/* Primary & Draft Buttons */}
                  <div className="font-ui mt-6 space-y-2.5">
                    <button
                      type="button"
                      disabled={submitting || uploading}
                      onClick={() => handleSubmitArticle("published")}
                      className="flex w-full items-center justify-center gap-2 bg-[#d91e26] px-5 py-4 text-xs font-extrabold tracking-[0.22em] text-white uppercase shadow-lg transition hover:bg-[#ef2b33] disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>PUBLISHING...</span>
                        </>
                      ) : (
                        <span>
                          {form.id ? "UPDATE LIVE ARTICLE" : "PUBLISH LIVE NOW"}
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={submitting || uploading}
                      onClick={() => handleSubmitArticle("draft")}
                      className="flex w-full items-center justify-center gap-2 border border-white/20 bg-transparent px-5 py-3 text-[11px] font-extrabold tracking-[0.2em] text-white/75 uppercase transition hover:border-white hover:text-white disabled:opacity-50"
                    >
                      <span>SAVE AS DRAFT</span>
                    </button>
                  </div>
                </section>
              </div>
            </aside>
          </div>
        )}

        {/* ================= TAB 2: NEWSROOM ARCHIVE MANAGER ================= */}
        {activeTab === "archive" && (
          <section className="space-y-6">
            {/* Search + Category Filter Bar */}
            <div className="flex flex-col justify-between gap-4 border border-white/15 bg-[#0d0d10] p-5 lg:flex-row lg:items-center">
              <div className="flex flex-wrap items-center gap-2">
                {["ALL", ...DESK_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setArchiveCategory(cat)}
                    className={`font-ui border px-3.5 py-1.5 text-[10px] font-extrabold tracking-[0.18em] uppercase transition ${
                      archiveCategory === cat
                        ? "border-[#d91e26] bg-[#d91e26] text-white"
                        : "border-white/15 text-white/65 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5 border border-white/15 bg-[#070709] px-3.5 py-2 lg:w-80">
                <Search className="h-4 w-4 text-[#d91e26]" />
                <input
                  type="text"
                  value={archiveQuery}
                  onChange={(e) => setArchiveQuery(e.target.value)}
                  placeholder="Search archive..."
                  className="font-ui w-full bg-transparent text-xs text-white placeholder-white/35 outline-none"
                />
              </div>
            </div>

            {/* Articles List */}
            {filteredArchive.length === 0 ? (
              <div className="border border-white/12 bg-[#0d0d10] p-14 text-center">
                <p className="font-magazine text-2xl font-bold uppercase">
                  NO DISPATCHES FOUND
                </p>
                <p className="font-ui mt-2 text-xs text-white/50">
                  Compose your first story or clear the active filter.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/10 border border-white/15 bg-[#0d0d10]">
                {filteredArchive.map((art) => {
                  const artId = art.id || art._id;
                  const isDraft = art.status === "draft";
                  return (
                    <div
                      key={artId}
                      className="flex flex-col justify-between gap-5 p-5 transition hover:bg-white/[0.02] md:flex-row md:items-center"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-4">
                        <div className="h-18 w-28 shrink-0 overflow-hidden border border-white/12 bg-black">
                          {art.imageUrl && (
                            <img
                              src={cropImg(
                                art.imageUrl,
                                "c_fill,g_auto,f_auto,q_auto,w_280,h_180"
                              )}
                              alt={art.title}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="font-ui flex flex-wrap items-center gap-2 text-[10px] font-extrabold tracking-[0.18em] uppercase">
                            <span className="bg-[#d91e26] px-2 py-0.5 text-white">
                              {art.category}
                            </span>
                            <span
                              className={`border px-2 py-0.5 ${
                                isDraft
                                  ? "border-amber-500/50 text-amber-400"
                                  : "border-emerald-500/40 text-emerald-400"
                              }`}
                            >
                              {isDraft ? "DRAFT" : "LIVE"}
                            </span>
                            <span className="text-white/45">
                              {art.readTime || "3 MIN READ"}
                            </span>
                          </div>

                          <h3 className="font-magazine mt-1.5 line-clamp-1 text-lg font-bold text-white sm:text-xl">
                            {art.title}
                          </h3>

                          {art.hindiSubline && (
                            <p className="font-tiro mt-0.5 line-clamp-1 text-xs text-white/60">
                              {art.hindiSubline}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="font-ui flex shrink-0 items-center gap-2 text-[10px] font-extrabold tracking-[0.16em] uppercase">
                        {!isDraft && (
                          <Link
                            href={`/${String(art.category).toLowerCase()}/${art.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 border border-white/15 px-3 py-2 text-white/80 transition hover:border-white hover:text-white"
                          >
                            <span>VIEW</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={() => handleEditFromArchive(art)}
                          className="inline-flex items-center gap-1.5 border border-white/20 px-3.5 py-2 text-white transition hover:border-[#d91e26] hover:bg-[#d91e26]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>EDIT</span>
                        </button>

                        <button
                          type="button"
                          disabled={deletingId === artId}
                          onClick={() => handleDeleteArticle(artId)}
                          className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-2 text-white/55 transition hover:border-[#d91e26] hover:text-[#ff4d52] disabled:opacity-40"
                        >
                          {deletingId === artId ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}