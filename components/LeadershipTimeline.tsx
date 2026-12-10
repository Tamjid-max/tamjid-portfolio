import { formatRange } from "@/lib/format";
import { Empty, ExternalLink, SanityImg, type Img } from "./ui";
import { Reveal } from "./Reveal";

type Role = {
  _id: string;
  role: string | null;
  organization: string | null;
  startDate: string | null;
  endDate: string | null;
  url: string | null;
  links?: { _key: string; label: string | null; url: string | null }[] | null;
  logo?: Img;
};

// LinkedIn-style: one card per organization, its positions stacked newest first on a connector line.
export function LeadershipTimeline({ items }: { items: Role[] | null }) {
  if (!items?.length) return <Empty>Leadership roles will appear here.</Empty>;
  const groups = new Map<string, Role[]>();
  for (const r of items) {
    const k = r.organization || r._id;
    groups.set(k, [...(groups.get(k) || []), r]);
  }
  return (
    <div className="space-y-5">
      {[...groups].map(([org, roles], gi) => {
        roles.sort((a, b) => (b.startDate || "").localeCompare(a.startDate || ""));
        const logo = roles.find((r) => r.logo?.url)?.logo;
        const url = roles.find((r) => r.url)?.url;
        const links = roles.find((r) => r.links?.length)?.links || [];
        const starts = roles.map((r) => r.startDate).filter(Boolean).sort() as string[];
        const ongoing = roles.some((r) => r.startDate && !r.endDate);
        const ends = roles.map((r) => r.endDate).filter(Boolean).sort() as string[];
        const span = starts.length ? formatRange(starts[0], ongoing ? null : ends.at(-1) || starts.at(-1)!) : "";
        return (
          <Reveal key={org} delay={Math.min(gi, 4) * 0.05} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center gap-4">
              {logo?.url ? (
                <SanityImg image={logo} sizes="56px" className="h-14 w-14 shrink-0 rounded-xl border border-line bg-white object-contain p-1" />
              ) : (
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-accent-soft font-serif text-xl text-accent">{org[0]}</span>
              )}
              <div className="min-w-0">
                <h2 className="font-serif text-lg leading-snug text-ink">{org}</h2>
                {roles.length > 1 && span && <p className="text-sm text-muted">{roles.length} roles · {span}</p>}
              </div>
            </div>
            <ol className="mt-4 ml-7 border-l-2 border-line">
              {roles.map((r) => (
                <li key={r._id} className="relative pb-3 pl-6 last:pb-0">
                  <span aria-hidden className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-surface bg-peach" />
                  <p className="font-semibold text-ink">{r.role}</p>
                  {r.startDate && <p className="text-sm text-muted">{formatRange(r.startDate, r.endDate)}</p>}
                </li>
              ))}
            </ol>
            {(url || links.length > 0) && (
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {url && <ExternalLink href={url}>Website</ExternalLink>}
                {links.map((l) => l.url && <ExternalLink key={l._key} href={l.url}>{l.label || "Link"}</ExternalLink>)}
              </div>
            )}
          </Reveal>
        );
      })}
    </div>
  );
}
