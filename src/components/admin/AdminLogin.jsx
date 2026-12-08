"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock } from "lucide-react";

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const payload = JSON.stringify({
      username: username.trim(),
      password,
    });

    try {
      let res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      });

      if (res.status === 404 || res.status === 405) {
        res = await fetch("/api/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Invalid credentials.");
      }

      router.refresh();
      window.location.reload();
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-[#070708] px-5 text-[#f5f2eb]">
      <div className="paper-grain pointer-events-none absolute inset-0" />

      <div className="relative z-10 w-full max-w-md border border-white/15 bg-[#0d0d10] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)]">
        <div className="h-[3px] w-full bg-[#d91e26]" />

        <div className="p-8 sm:p-10">
          <div className="font-ui flex items-center justify-between text-[10px] font-extrabold tracking-[0.22em] uppercase">
            <span className="flex items-center gap-2 text-[#ff4d52]">
              <Lock className="h-3.5 w-3.5 text-[#d91e26]" />
              RESTRICTED ACCESS
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-white/50 transition hover:text-white"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>SITE</span>
            </Link>
          </div>

          <h1 className="font-magazine mt-5 text-3xl leading-none font-bold text-white uppercase">
            EDITORIAL STUDIO<span className="text-[#d91e26]">.</span>
          </h1>
          <p className="font-ui mt-2 text-xs text-white/55">
            Sign in with your newsroom credentials to compose and manage
            dispatches.
          </p>

          {error && (
            <div className="font-ui mt-5 border border-[#d91e26] bg-[#d91e26]/12 px-4 py-3 text-xs font-bold text-[#ff9da1]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label className="font-ui block text-[10px] font-extrabold tracking-[0.2em] text-white/60 uppercase">
                EDITOR USERNAME
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                className="font-ui mt-2 w-full border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white outline-none transition focus:border-[#d91e26]"
              />
            </div>

            <div>
              <label className="font-ui block text-[10px] font-extrabold tracking-[0.2em] text-white/60 uppercase">
                PASSKEY
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••••••"
                className="font-ui mt-2 w-full border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white outline-none transition focus:border-[#d91e26]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="font-ui flex w-full items-center justify-center gap-2 bg-[#d91e26] px-5 py-3.5 text-xs font-extrabold tracking-[0.22em] text-white uppercase transition hover:bg-[#ef2b33] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>VERIFYING...</span>
                </>
              ) : (
                <span>ENTER STUDIO</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}