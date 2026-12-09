import Link from "next/link";
import { formatDay, formatMonth, formatRange } from "@/lib/format";
import { ExternalLink, SanityImg, Tags, type Img } from "./ui";

type Card = {
  _id: string;
  title: string | null;
  slug: string | null;
  summary: string | null;
  startDate?: string | null;
  endDate?: string | null;
  technologies?: string[] | null;
  coverImage?: Img;
};

export function WorkCard({ item, base, label }: { item: Card; base: "/research" | "/projects"; label?: string | null }) {
  const href = item.slug ? `${base}/${item.slug}` : base;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-14px_rgb(30_40_90/0.3)]">
      {item.coverImage?.url && (
        <div className="aspect-[16/9] overflow-hidden border-b border-line bg-accent-soft">
          <SanityImg
            image={item.coverImage}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="mb-2 font-mono text-[0.7rem] uppercase tracking-wider text-muted">
          {[label, formatRange(item.startDate, item.endDate)].filter(Boolean).join(" · ")}
        </p>
        <h3 className="font-serif text-xl leading-snug text-ink">
          <Link href={href} className="after:absolute after:inset-0">
            {item.title}
          </Link>
        </h3>
        {item.summary && <p className="mt-2 line-clamp-3 text-[0.95rem] leading-relaxed text-muted">{item.summary}</p>}
        <div className="mt-auto pt-4">
          <Tags items={item.technologies} max={4} />
        </div>
      </div>
    </article>
  );
}

type Publication = {
  _id: string;
  title: string | null;
  authors: string[] | null;
  type: string | null;
  status: string | null;
  venue: string | null;
  year: number | null;
  doi: string | null;
  url: string | null;
  pdfUrl: string | null;
};

const OWN_NAME = /tamjid/i;

export function PublicationItem({ pub }: { pub: Publication }) {
  return (
    <article className="border-b border-line py-6 last:border-0">
      <p className="mb-1.5 font-mono text-[0.7rem] uppercase tracking-wider text-muted">
        {[pub.type, pub.year, pub.status !== "Published" ? pub.status : null].filter(Boolean).join(" · ")}
      </p>
      <h3 className="font-serif text-lg leading-snug text-ink">{pub.title}</h3>
      {pub.authors && (
        <p className="mt-1.5 text-sm text-muted">
          {pub.authors.map((a, i) => (
            <span key={`${a}-${i}`}>
              {OWN_NAME.test(a) ? <strong className="font-semibold text-ink">{a}</strong> : a}
              {i < pub.authors!.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
      )}
      {pub.venue && <p className="mt-1 text-sm italic text-muted">{pub.venue}</p>}
      <div className="mt-3 flex flex-wrap gap-4">
        {pub.doi && <ExternalLink href={`https://doi.org/${pub.doi}`}>DOI</ExternalLink>}
        {pub.url && <ExternalLink href={pub.url}>Paper</ExternalLink>}
        {pub.pdfUrl && <ExternalLink href={pub.pdfUrl}>PDF</ExternalLink>}
      </div>
    </article>
  );
}

type Achievement = {
  _id: string;
  title: string | null;
  issuer: string | null;
  date: string | null;
  category: string | null;
  description: string | null;
  url: string | null;
  image?: Img;
};

export function AchievementItem({ item, compact = false }: { item: Achievement; compact?: boolean }) {
  return (
    <article className="grid gap-4 border-b border-line py-6 last:border-0 sm:grid-cols-[8rem_1fr]">
      <p className="font-mono text-xs uppercase tracking-wider text-muted sm:pt-1">{compact ? formatMonth(item.date) : formatDay(item.date)}</p>
      <div className="flex gap-5">
        <div className="flex-1">
          {item.category && !compact && <p className="mb-1 text-xs font-medium uppercase tracking-wider text-accent">{item.category}</p>}
          <h3 className="font-serif text-lg leading-snug text-ink">{item.title}</h3>
          {item.issuer && <p className="mt-0.5 text-sm text-muted">{item.issuer}</p>}
          {!compact && item.description && <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{item.description}</p>}
          {!compact && item.url && (
            <div className="mt-2">
              <ExternalLink href={item.url}>Details</ExternalLink>
            </div>
          )}
        </div>
        {!compact && item.image?.url && (
          <SanityImg image={item.image} sizes="160px" className="h-24 w-32 shrink-0 rounded-md border border-line object-cover sm:h-28 sm:w-40" />
        )}
      </div>
    </article>
  );
}
