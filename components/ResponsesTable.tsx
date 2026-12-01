"use client";

import { useEffect, useState } from "react";
import type { ResponseRow } from "@/lib/supabase";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ResponsesTable({ rows }: { rows: ResponseRow[] }) {
  const [selected, setSelected] = useState<ResponseRow | null>(null);

  useEffect(() => {
    if (!selected) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setSelected(null);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <>
      <div className="mt-10 overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--muted)]/40 text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
              <th className="py-3 pr-6 font-normal">Name</th>
              <th className="py-3 pr-6 font-normal">Answer</th>
              <th className="py-3 font-normal whitespace-nowrap">Time</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-8 text-sm text-[var(--muted)]">
                  No responses yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelected(row)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(row);
                    }
                  }}
                  className="cursor-pointer border-b border-[var(--muted)]/20 align-top transition-colors duration-200 hover:bg-[var(--muted)]/10 focus:bg-[var(--muted)]/10 focus:outline-none"
                >
                  <td className="py-4 pr-6 whitespace-nowrap text-[var(--accent)]">
                    {row.name}
                  </td>
                  <td className="min-w-[260px] py-4 pr-6 text-[var(--text)]">
                    <p className="line-clamp-2 leading-relaxed">{row.answer}</p>
                  </td>
                  <td
                    suppressHydrationWarning
                    className="py-4 whitespace-nowrap text-[var(--muted)]"
                  >
                    {formatDate(row.created_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="letter-sender"
          onClick={() => setSelected(null)}
          className="fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-6 py-10"
        >
          <article
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto border border-[var(--accent)]/40 bg-[var(--bg)] p-8 sm:p-10"
          >
            <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-[var(--muted)]/25 pb-5">
              <h2
                id="letter-sender"
                className="font-[family-name:var(--font-serif)] text-2xl font-normal text-[var(--accent)] sm:text-3xl"
              >
                {selected.name}
              </h2>
              <time
                suppressHydrationWarning
                dateTime={selected.created_at}
                className="text-xs tracking-wide text-[var(--muted)]"
              >
                {formatDate(selected.created_at)}
              </time>
            </header>

            <div className="mt-7 whitespace-pre-wrap break-words text-base leading-[1.85] text-[var(--text)]">
              {selected.answer}
            </div>

            <footer className="mt-9 flex justify-end border-t border-[var(--muted)]/20 pt-5">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="cursor-pointer border border-[var(--accent)] bg-transparent px-6 py-2 text-xs uppercase tracking-[0.12em] text-[var(--accent)] transition-colors duration-200 hover:bg-[var(--accent)] hover:text-[var(--bg)]"
              >
                Close
              </button>
            </footer>
          </article>
        </div>
      )}
    </>
  );
}
