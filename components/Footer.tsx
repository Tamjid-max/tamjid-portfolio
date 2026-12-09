import Link from "next/link";
import { allNav } from "@/lib/nav";

type Social = { platform: string | null; url: string | null };

export function Footer({ name, socials, note, year }: { name: string; socials: Social[]; note?: string | null; year: number }) {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-12 sm:grid-cols-[1.2fr_2fr] sm:px-8">
        <div>
          <p className="font-serif text-lg text-ink">{name}</p>
          {note && <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{note}</p>}
          {socials.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {socials.map((s) => (
                <li key={s.url}>
                  <a href={s.url!} target="_blank" rel="noopener noreferrer me" className="text-muted hover:text-accent">
                    {s.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            {allNav.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="mx-auto w-full max-w-7xl border-t border-line px-5 py-6 text-xs text-muted sm:px-8">
        © {year} {name}
      </p>
    </footer>
  );
}
