"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { allNav, primaryNav, secondaryNav } from "@/lib/nav";

const isActive = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

export function Header({ name }: { name: string }) {
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  // Close menus on navigation
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setMenuOpen(false);
    setMoreOpen(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMoreOpen(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const linkClass = (href: string) =>
    `rounded px-2.5 py-1.5 text-[0.9rem] transition-colors ${
      isActive(path, href) ? "text-ink" : "text-muted hover:text-ink"
    }`;
  const moreActive = secondaryNav.some((l) => isActive(path, l.href));

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-bg/85 backdrop-blur-md">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:bg-surface focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="font-serif text-xl tracking-tight text-ink">
          {name}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {primaryNav.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass(l.href)} aria-current={isActive(path, l.href) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-controls="more-menu"
              onClick={() => setMoreOpen((v) => !v)}
              className={`flex items-center gap-1 rounded px-2.5 py-1.5 text-[0.9rem] transition-colors ${
                moreActive ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              More
              <svg aria-hidden width="10" height="10" viewBox="0 0 10 10" className={`transition-transform ${moreOpen ? "rotate-180" : ""}`}>
                <path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
            {moreOpen && (
              <ul id="more-menu" className="absolute right-0 mt-2 w-56 rounded-md border border-line bg-surface p-1.5 shadow-lg shadow-black/5">
                {secondaryNav.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={isActive(path, l.href) ? "page" : undefined}
                      className={`block rounded px-3 py-2 text-sm hover:bg-accent-soft ${isActive(path, l.href) ? "text-accent" : "text-ink"}`}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link
            href="/contact"
            className="ml-3 rounded-full border border-ink/80 px-4 py-1.5 text-[0.85rem] text-ink transition-colors hover:bg-ink hover:text-bg"
          >
            Contact
          </Link>
        </nav>

        <button
          type="button"
          className="-mr-2 p-2 text-ink lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <svg aria-hidden width="22" height="22" viewBox="0 0 22 22">
            {menuOpen ? (
              <path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="1.6" />
            ) : (
              <path d="M3 7h16M3 15h16" stroke="currentColor" strokeWidth="1.6" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Mobile" className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-bg px-5 pb-10 lg:hidden">
          <ul className="divide-y divide-line">
            {allNav.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(path, l.href) ? "page" : undefined}
                  className={`block py-3.5 font-serif text-xl ${isActive(path, l.href) ? "text-accent" : "text-ink"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
