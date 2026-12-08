import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongodb";
import Poll from "@/models/Poll";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();
    const poll = await Poll.findOne({ isActive: true }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ poll });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    await connectDB();
    const { pollId, optionId } = await request.json();

    if (!pollId || !optionId) {
      return NextResponse.json({ error: "Missing pollId or optionId." }, { status: 400 });
    }

    const updated = await Poll.findOneAndUpdate(
      { _id: pollId, "options.id": optionId },
      { $inc: { "options.$.votes": 1 } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Poll not found." }, { status: 404 });
    }

    return NextResponse.json({ poll: updated });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { question, hindiQuestion, options } = await request.json();

    if (!question || !Array.isArray(options) || options.length < 2) {
      return NextResponse.json(
        { error: "Question and at least 2 options are required." },
        { status: 400 }
      );
    }

    await Poll.updateMany({}, { isActive: false });

    const poll = await Poll.create({
      question: question.trim(),
      hindiQuestion: hindiQuestion?.trim() || "",
      options: options.map((label, idx) => ({
        id: `opt_${idx + 1}`,
        label: String(label).trim().toUpperCase(),
        votes: 0,
      })),
      isActive: true,
    });

    revalidatePath("/");
    return NextResponse.json({ poll }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}