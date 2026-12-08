import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Article from "@/models/Article";
import { cloudinary } from "@/lib/cloudinary";
import { getAdminSession } from "@/lib/auth";

function calculateReadTime(content = "") {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} MIN READ`;
}

export async function PUT(request, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const body = await request.json();

    const updateData = {
      title: body.title?.trim(),
      category: body.category?.toUpperCase(),
      hindiSubline: body.hindiSubline?.trim() ?? "",
      summary: body.summary?.trim(),
      content: body.content?.trim(),
      imageUrl: body.imageUrl?.trim(),
      imagePublicId: body.imagePublicId ?? "",
      adminName: (body.adminName || "SANDEEP SINGH").toUpperCase(),
      role: (body.role || "CHIEF EDITOR").toUpperCase(),
      isDailyTop: body.isDailyTop !== false,
      isInFocus: Boolean(body.isInFocus),
      status: body.status === "draft" ? "draft" : "published",
      seoTitle: body.seoTitle?.trim() || "",
      seoDescription: body.seoDescription?.trim() || "",
    };

    if (updateData.content) {
      updateData.readTime = calculateReadTime(updateData.content);
    }

    const updated = await Article.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    revalidatePath("/");
    revalidatePath("/latest");
    revalidatePath(`/${updated.category.toLowerCase()}`);
    revalidatePath(`/${updated.category.toLowerCase()}/${updated.slug}`);

    return NextResponse.json({ article: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Update failed." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const deleted = await Article.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }

    // Cloudinary se purani image bhi cleanly remove kar do taaki storage free rahe
    if (deleted.imagePublicId) {
      try {
        await cloudinary.uploader.destroy(deleted.imagePublicId);
      } catch {
        // Ignore Cloudinary cleanup error silently
      }
    }

    revalidatePath("/");
    revalidatePath("/latest");
    revalidatePath(`/${deleted.category.toLowerCase()}`);

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Delete failed." },
      { status: 500 }
    );
  }
}