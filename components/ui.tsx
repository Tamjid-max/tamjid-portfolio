import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export type Img = { alt?: string | null; url?: string | null; lqip?: string | null; width?: number | null; height?: number | null } | null | undefined;

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>;
}

export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: ReactNode }) {
  return (
    <Container className="pt-14 pb-10 sm:pt-20 sm:pb-14">
      <Reveal>
        {eyebrow && <p className="mb-4 font-mono text-xs uppercase tracking-[0.18em] text-accent">{eyebrow}</p>}
        <h1 className="font-serif text-4xl leading-tight tracking-tight text-ink sm:text-5xl">{title}</h1>
        {intro && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{intro}</div>}
      </Reveal>
    </Container>
  );
}

export function SectionHeading({ title, href, linkLabel = "View all" }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-8 flex items-baseline justify-between gap-4 border-b border-line pb-3">
      <h2 className="font-serif text-2xl tracking-tight text-ink sm:text-[1.75rem]">{title}</h2>
      {href && (
        <Link href={href} className="shrink-0 text-sm text-muted transition-colors hover:text-accent">
          {linkLabel} <span aria-hidden>→</span>
        </Link>
      )}
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return <span className="inline-block rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{children}</span>;
}

export function Tags({ items, max }: { items?: (string | null)[] | null; max?: number }) {
  const list = (items || []).filter(Boolean) as string[];
  if (!list.length) return null;
  const shown = max ? list.slice(0, max) : list;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tags">
      {shown.map((t) => (
        <li key={t}>
          <Tag>{t}</Tag>
        </li>
      ))}
      {max && list.length > max && (
        <li>
          <Tag>+{list.length - max}</Tag>
        </li>
      )}
    </ul>
  );
}

export function Empty({ children = "Nothing here yet — check back soon." }: { children?: ReactNode }) {
  return <p className="rounded-md border border-dashed border-line px-5 py-10 text-center text-muted">{children}</p>;
}

export function ExternalLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 text-sm text-accent underline-offset-4 hover:underline ${className}`}
    >
      {children}
      <span aria-hidden className="text-xs">↗</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export function SanityImg({ image, sizes, className = "", priority = false }: { image: Img; sizes: string; className?: string; priority?: boolean }) {
  if (!image?.url) return null;
  return (
    <Image
      src={image.url}
      alt={image.alt || ""}
      width={image.width || 1200}
      height={image.height || 800}
      sizes={sizes}
      priority={priority}
      placeholder={image.lqip ? "blur" : "empty"}
      blurDataURL={image.lqip || undefined}
      className={className}
    />
  );
}

/** Two-column timeline row used by education, experience, leadership, etc. */
export function TimelineItem({ meta, children }: { meta: ReactNode; children: ReactNode }) {
  return (
    <li className="grid gap-2 border-b border-line py-8 first:pt-0 last:border-0 sm:grid-cols-[11rem_1fr] sm:gap-8">
      <div className="font-mono text-xs uppercase tracking-wider text-muted sm:pt-1.5">{meta}</div>
      <div>{children}</div>
    </li>
  );
}

export function Bullets({ items }: { items?: (string | null)[] | null }) {
  const list = (items || []).filter(Boolean) as string[];
  if (!list.length) return null;
  return (
    <ul className="mt-3 space-y-1.5 text-[0.95rem] leading-relaxed text-muted">
      {list.map((h) => (
        <li key={h} className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-2 before:bg-muted/60">
          {h}
        </li>
      ))}
    </ul>
  );
}
