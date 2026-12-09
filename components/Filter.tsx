"use client";

import { useMemo, useState, type ReactNode } from "react";

type Props<T> = {
  items: T[];
  label: string;
  categories: (item: T) => string | null | undefined;
  text: (item: T) => string;
  render: (items: T[]) => ReactNode;
};

/** Client-side search + category filter for list pages. */
export function Filter<T>({ items, label, categories, text, render }: Props<T>) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const cats = useMemo(() => [...new Set(items.map(categories).filter(Boolean) as string[])].sort(), [items, categories]);

  const q = query.trim().toLowerCase();
  const shown = items.filter((i) => (!cat || categories(i) === cat) && (!q || text(i).toLowerCase().includes(q)));

  return (
    <>
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {cats.length > 1 ? (
          <div role="group" aria-label={`Filter ${label}`} className="flex flex-wrap gap-2">
            {[null, ...cats].map((c) => (
              <button
                key={c ?? "all"}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={`rounded-full border px-3.5 py-1 text-sm transition-colors ${
                  cat === c ? "border-ink bg-ink text-bg" : "border-line text-muted hover:border-ink/40 hover:text-ink"
                }`}
              >
                {c ?? "All"}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <label className="relative block sm:w-72">
          <span className="sr-only">Search {label}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${label}…`}
            className="w-full rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </label>
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {label} shown
      </p>
      {shown.length ? render(shown) : <p className="py-10 text-center text-muted">No {label} match your search.</p>}
    </>
  );
}
