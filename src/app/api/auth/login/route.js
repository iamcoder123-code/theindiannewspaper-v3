import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { SESSION_COOKIE, signAdminToken } from "@/lib/auth";

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const expectedUser = process.env.ADMIN_USERNAME || "admin";
    const rawHashEnv = process.env.ADMIN_PASSWORD_HASH || "";

    if (!rawHashEnv) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD_HASH is not configured in .env.local." },
        { status: 500 }
      );
    }

    // Supports both direct $2b$... hash and base64-encoded bcrypt hash
    const passwordHash = rawHashEnv.startsWith("$2")
      ? rawHashEnv
      : Buffer.from(rawHashEnv, "base64").toString("utf8");

    const userMatch = username.trim().toLowerCase() === expectedUser.trim().toLowerCase();
    const passMatch = await bcrypt.compare(password, passwordHash);

    if (!userMatch || !passMatch) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    const token = await signAdminToken({
      username: expectedUser,
      role: "admin",
    });

    const response = NextResponse.json({ success: true, username: expectedUser });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Login failed." },
      { status: 500 }
    );
  }
}