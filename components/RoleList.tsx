import { formatRange } from "@/lib/format";
import { Bullets, Empty, ExternalLink, SanityImg, TimelineItem, type Img } from "./ui";
import { Reveal } from "./Reveal";

type Role = {
  _id: string;
  role: string | null;
  organization: string | null;
  type?: string | null;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
  highlights: string[] | null;
  url: string | null;
  logo?: Img;
};

export function RoleList({ items, empty }: { items: Role[] | null; empty: string }) {
  if (!items?.length) return <Empty>{empty}</Empty>;
  return (
    <ol>
      {items.map((r) => (
        <TimelineItem key={r._id} meta={formatRange(r.startDate, r.endDate)}>
          <Reveal className="flex gap-4">
            {r.logo?.url && <SanityImg image={r.logo} sizes="48px" className="mt-1 h-11 w-11 shrink-0 rounded-md border border-line bg-white object-contain p-1" />}
            <div>
              <h2 className="font-serif text-xl leading-snug text-ink">{r.role}</h2>
              <p className="mt-0.5 text-muted">
                {r.organization}
                {r.type ? ` · ${r.type}` : ""}
                {r.location ? ` · ${r.location}` : ""}
              </p>
              {r.description && <p className="mt-3 leading-relaxed text-ink/90">{r.description}</p>}
              <Bullets items={r.highlights} />
              {r.url && (
                <div className="mt-3">
                  <ExternalLink href={r.url}>Website</ExternalLink>
                </div>
              )}
            </div>
          </Reveal>
        </TimelineItem>
      ))}
    </ol>
  );
}
