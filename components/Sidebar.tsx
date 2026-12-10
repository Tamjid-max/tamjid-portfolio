import { Briefcase, Building2, Code, FileText, Globe, GraduationCap, Mail, MapPin, type LucideIcon } from "lucide-react";
import { SanityImg, type Img } from "./ui";

type Social = { platform: string | null; url: string | null };
export type SidebarProfile = {
  name: string;
  headline?: string | null;
  affiliation?: string | null;
  location?: string | null;
  email?: string | null;
  cvUrl?: string | null;
  photo?: Img;
  socials: Social[];
};

const icons: [RegExp, LucideIcon][] = [
  [/github|gitlab/i, Code],
  [/linkedin/i, Briefcase],
  [/scholar|researchgate|orcid/i, GraduationCap],
];
const iconFor = (platform: string | null) => icons.find(([re]) => re.test(platform || ""))?.[1] ?? Globe;

function Row({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <span className="min-w-0 break-words">{children}</span>
    </li>
  );
}

// Profile card in the spirit of academic homepages: sticky column on desktop, compact card on mobile.
export function Sidebar({ p }: { p: SidebarProfile }) {
  const initials = p.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("");
  const link = "text-muted transition-colors hover:text-accent";

  return (
    <aside aria-label="About Tamjid" className="lg:sticky lg:top-24 lg:self-start">
      <div className="flex items-center gap-4 rounded-3xl bg-surface p-5 shadow-[0_1px_0_var(--line),0_8px_30px_-12px_rgb(30_40_90/0.15)] lg:block lg:p-6">
        <div className="relative w-fit shrink-0">
          <span aria-hidden className="absolute -inset-1.5 rounded-full border-2 border-dashed border-peach/70" />
          {p.photo?.url ? (
            <SanityImg image={p.photo} priority sizes="160px" className="photo-grade relative aspect-square w-20 rounded-full bg-accent-soft object-cover object-top lg:w-36" />
          ) : (
            <span className="relative grid aspect-square w-20 place-items-center rounded-full bg-accent font-serif text-2xl text-bg lg:w-36 lg:text-5xl">
              {initials}
            </span>
          )}
        </div>
        <div className="min-w-0 lg:mt-6">
          <p className="font-serif text-xl leading-tight text-ink lg:text-2xl">{p.name}</p>
          {p.headline && <p className="mt-1.5 line-clamp-3 text-sm leading-snug text-muted lg:line-clamp-none">{p.headline}</p>}
        </div>
      </div>

      <ul className="mt-4 hidden space-y-2.5 px-2 text-sm text-muted lg:block">
        {p.location && <Row icon={MapPin}>{p.location}</Row>}
        {p.affiliation && <Row icon={Building2}>{p.affiliation}</Row>}
        {p.email && (
          <Row icon={Mail}>
            <a href={`mailto:${p.email}`} className={link}>
              Email
            </a>
          </Row>
        )}
        {p.socials.map((s) => (
          <Row key={s.url} icon={iconFor(s.platform)}>
            <a href={s.url!} target="_blank" rel="noopener noreferrer me" className={link}>
              {s.platform}
            </a>
          </Row>
        ))}
        {p.cvUrl && (
          <Row icon={FileText}>
            <a href={`${p.cvUrl}?dl=Tamjid-Tahmid-CV.pdf`} className={link}>
              Download CV
            </a>
          </Row>
        )}
      </ul>

      {/* Mobile: links as a single wrapping row */}
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 px-1 text-sm lg:hidden">
        {p.socials.map((s) => (
          <li key={s.url}>
            <a href={s.url!} target="_blank" rel="noopener noreferrer me" className={link}>
              {s.platform}
            </a>
          </li>
        ))}
        {p.cvUrl && (
          <li>
            <a href={`${p.cvUrl}?dl=Tamjid-Tahmid-CV.pdf`} className={link}>
              CV
            </a>
          </li>
        )}
      </ul>
    </aside>
  );
}
