"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!password || loading) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || "Incorrect password.");
        setLoading(false);
        return;
      }

      router.refresh();
    } catch {
      setError("Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <div className="fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm border border-[var(--muted)]/40 bg-[var(--bg)] p-6"
      >
        <h1 className="font-[family-name:var(--font-serif)] text-2xl font-normal text-[var(--text)]">
          Admin access
        </h1>
        <p className="mt-2 text-xs text-[var(--muted)]">
          Enter your admin password to view responses.
        </p>

        <div className="mt-6">
          <label
            htmlFor="admin-password"
            className="block text-xs tracking-wide text-[var(--muted)]"
          >
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            autoFocus
            value={password}
            disabled={loading}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError("");
            }}
            className="mt-2 w-full border-b border-[var(--muted)] bg-transparent pb-2 text-[18px] text-[var(--text)] transition-colors duration-200 focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs text-[var(--accent)]">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={!password || loading}
            className="w-full cursor-pointer border border-[var(--accent)] bg-transparent px-6 py-2.5 text-xs uppercase tracking-[0.12em] text-[var(--accent)] transition-colors duration-200 hover:bg-[var(--accent)] hover:text-[var(--bg)] disabled:pointer-events-none disabled:opacity-40 min-[480px]:w-auto"
          >
            {loading ? "Checking..." : "Unlock"}
          </button>
        </div>
      </form>
    </div>
  );
}
