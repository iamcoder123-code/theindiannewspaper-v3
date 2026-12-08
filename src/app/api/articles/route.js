import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Article from "@/models/Article";
import { getAdminSession } from "@/lib/auth";

function createSlug(text, fallbackPrefix = "story") {
  const cleaned = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 75);

  if (cleaned && cleaned.length >= 2) {
    return cleaned;
  }

  return `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function calculateReadTime(content = "") {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} MIN READ`;
}

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const includeDrafts = searchParams.get("all") === "true";
    const category = searchParams.get("category");

    const filter = {};
    if (includeDrafts) {
      const session = await getAdminSession();
      if (!session) filter.status = "published";
    } else {
      filter.status = "published";
    }

    if (
      category &&
      category.toUpperCase() !== "ALL" &&
      category.toUpperCase() !== "LATEST"
    ) {
      filter.category = category.toUpperCase();
    }

    const articles = await Article.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({ articles });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch articles." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await request.json();

    if (
      !body.title ||
      !body.category ||
      !body.summary ||
      !body.content ||
      !body.imageUrl
    ) {
      return NextResponse.json(
        {
          error:
            "Title, category, summary, content, and imageUrl are required.",
        },
        { status: 400 }
      );
    }

    const categoryUpper = String(body.category).toUpperCase();
    let slug = createSlug(
      body.slug || body.title,
      `${categoryUpper.toLowerCase()}-dispatch`
    );

    const existing = await Article.findOne({ slug }).lean();
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const article = await Article.create({
      title: body.title.trim(),
      slug,
      category: categoryUpper,
      hindiSubline: body.hindiSubline?.trim() || "",
      summary: body.summary.trim(),
      content: body.content.trim(),
      imageUrl: body.imageUrl.trim(),
      imagePublicId: body.imagePublicId || "",
      adminName: (body.adminName || "SANDEEP SINGH").toUpperCase(),
      role: (body.role || "CHIEF EDITOR").toUpperCase(),
      readTime: calculateReadTime(body.content),
      watermarkWord: (body.watermarkWord || categoryUpper).toUpperCase(),
      isDailyTop: body.isDailyTop !== false,
      isInFocus: Boolean(body.isInFocus),
      status: body.status === "draft" ? "draft" : "published",
      seoTitle: body.seoTitle?.trim() || "",
      seoDescription: body.seoDescription?.trim() || "",
      tags: Array.isArray(body.tags) ? body.tags : [],
    });

    revalidatePath("/");
    revalidatePath("/latest");
    revalidatePath(`/${article.category.toLowerCase()}`);

    return NextResponse.json({ article }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Failed to publish article." },
      { status: 500 }
    );
  }
}