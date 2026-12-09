import Link from "next/link";
import type { ReactNode } from "react";
import { formatRange } from "@/lib/format";
import { RichText } from "./RichText";
import { Container, ExternalLink, SanityImg, Tags, type Img } from "./ui";

type Props = {
  back: { href: string; label: string };
  eyebrow?: string | null;
  title: string | null;
  summary: string | null;
  startDate?: string | null;
  endDate?: string | null;
  coverImage?: Img;
  metrics?: { label?: string | null; value?: string | null; _key: string }[] | null;
  body?: unknown[] | null;
  gallery?: Img[] | null;
  technologies?: string[] | null;
  people?: string[] | null;
  links?: { label: string; url: string }[];
  children?: ReactNode;
};

export function Detail(p: Props) {
  const period = formatRange(p.startDate, p.endDate);
  return (
    <article>
      <Container className="max-w-4xl pt-12 sm:pt-16">
        <Link href={p.back.href} className="text-sm text-muted hover:text-accent">
          <span aria-hidden>←</span> {p.back.label}
        </Link>
        <p className="mt-8 font-mono text-xs uppercase tracking-[0.18em] text-accent">{[p.eyebrow, period].filter(Boolean).join(" · ")}</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight text-ink sm:text-5xl">{p.title}</h1>
        {p.summary && <p className="mt-5 text-lg leading-relaxed text-muted">{p.summary}</p>}
      </Container>

      {p.coverImage?.url && (
        <Container className="mt-10 max-w-5xl">
          <SanityImg image={p.coverImage} priority sizes="(min-width: 1024px) 960px, 100vw" className="w-full rounded-2xl border border-line" />
        </Container>
      )}

      <Container className="mt-12 grid max-w-4xl gap-12 md:grid-cols-[1fr_13rem]">
        <div className="min-w-0">
          {p.metrics?.length ? (
            <dl className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {p.metrics.map((m) => (
                <div key={m._key} className="rounded-2xl border border-line bg-surface p-4">
                  <dd className="font-serif text-3xl text-ink">{m.value}</dd>
                  <dt className="mt-1 text-sm text-muted">{m.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}
          <RichText value={p.body} />
          {p.gallery?.length ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {p.gallery.map((g, i) => (
                <SanityImg key={g?.url || i} image={g} sizes="(min-width: 768px) 360px, 100vw" className="w-full rounded-md border border-line" />
              ))}
            </div>
          ) : null}
          {p.children}
        </div>

        <aside className="space-y-8 text-sm md:border-l md:border-line md:pl-6">
          {p.technologies?.length ? (
            <div>
              <h2 className="mb-3 font-mono text-xs uppercase tracking-wider text-muted">Technologies</h2>
              <Tags items={p.technologies} />
            </div>
          ) : null}
          {p.people?.length ? (
            <div>
              <h2 className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">Collaborators</h2>
              <ul className="space-y-1 text-ink">
                {p.people.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {p.links?.length ? (
            <div>
              <h2 className="mb-2 font-mono text-xs uppercase tracking-wider text-muted">Links</h2>
              <ul className="space-y-1.5">
                {p.links.map((l) => (
                  <li key={l.url}>
                    <ExternalLink href={l.url}>{l.label}</ExternalLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </Container>
    </article>
  );
}

export function DetailSkeleton() {
  return (
    <Container className="max-w-4xl animate-pulse pt-16" aria-busy="true">
      <div className="h-4 w-24 rounded bg-line" />
      <div className="mt-10 h-10 w-3/4 rounded bg-line" />
      <div className="mt-6 h-4 w-full rounded bg-line" />
      <div className="mt-3 h-4 w-5/6 rounded bg-line" />
      <div className="mt-12 aspect-[16/9] w-full rounded-2xl bg-line" />
    </Container>
  );
}
