import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { sanityFetch } from "@/sanity/lib/fetch";
import { homeQuery, profileQuery } from "@/sanity/lib/queries";
import { AchievementItem, PublicationItem, WorkCard } from "@/components/cards";
import { SanityImg, Tags } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { HeroPhoto } from "@/components/HeroPhoto";
import { formatRange } from "@/lib/format";

const wrap = "w-full";
const card = "rounded-3xl bg-surface shadow-[0_1px_0_var(--line),0_8px_30px_-12px_rgb(30_40_90/0.15)]";

function Section({ n, label, title, href, linkLabel = "View all", children }: { n: number; label: string; title: string; href?: string; linkLabel?: string; children: ReactNode }) {
  return (
    <section className={`${wrap} py-12 sm:py-16`}>
      <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">
            {String(n).padStart(2, "0")} / {label}
          </p>
          <h2 className="mt-3 max-w-2xl font-serif text-3xl leading-tight text-ink sm:text-[2.6rem]">{title}</h2>
        </div>
        {href && (
          <Link href={href} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent">
            {linkLabel}
            <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        )}
      </Reveal>
      {children}
    </section>
  );
}

export default async function HomePage() {
  const [profile, home] = await Promise.all([sanityFetch(profileQuery), sanityFetch(homeQuery)]);
  const name = profile?.name || "Tamjid Tahmid";
  const firstName = name.split(/\s+/)[0];
  const portrait = profile?.heroPortrait?.url ? profile.heroPortrait : profile?.photo;
  const lead = home?.research?.[0];
  const counts = home?.counts;
  let n = 0;

  const stats = [
    counts?.projects ? { value: counts.projects, label: "Engineering projects" } : null,
    counts?.roles ? { value: counts.roles, label: "Leadership & service roles" } : null,
    counts?.activities ? { value: counts.activities, label: "Events & activities" } : null,
  ].filter(Boolean) as { value: number | string; label: string }[];

  return (
    <>
      {/* Hero */}
      <section className={`${wrap} relative grid items-center gap-10 pt-8 pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:pt-2 lg:pb-16`}>
        <Reveal className="order-2 lg:order-1">
          {profile?.tagline && (
            <p className="mb-6 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-muted">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-peach" />
              {profile.tagline}
            </p>
          )}
          <h1 className="font-serif text-5xl leading-[1.05] text-ink sm:text-6xl">
            Hey, I&apos;m{" "}
            <span className="relative inline-block text-accent">
              {firstName}
              <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full text-peach">
                <path d="M2 8c30-6 60-6 95-2s70 4 101-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          {profile?.headline && <p className="mt-8 max-w-xl text-xl leading-snug text-ink/85 sm:text-2xl">{profile.headline}</p>}
          {profile?.seeking && (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-sm text-accent">
              <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              {profile.seeking}
            </p>
          )}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/research" className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-bg shadow-sm transition-transform hover:-translate-y-0.5">
              Explore my work <ArrowDown aria-hidden className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5">
              Start a conversation <ArrowUpRight aria-hidden className="h-4 w-4" />
            </Link>
            {profile?.cvUrl && (
              <a href={`${profile.cvUrl}?dl=Tamjid-Tahmid-CV.pdf`} className="px-2 py-3 text-sm font-semibold text-accent underline-offset-4 hover:underline">
                Download CV
              </a>
            )}
          </div>
        </Reveal>

        <div className="relative order-1 mx-auto w-full max-w-[17rem] sm:max-w-xs lg:order-2 lg:max-w-sm">
          {portrait?.url ? <HeroPhoto image={portrait} cutout={Boolean(profile?.heroPortrait?.url)} name={name} /> : null}
        </div>

        <a href="#overview" className="absolute bottom-2 left-0 hidden items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted hover:text-accent lg:flex">
          <ArrowDown aria-hidden className="h-3.5 w-3.5 animate-bounce" /> Scroll to discover
        </a>
      </section>

      {/* Stats */}
      {stats.length > 0 && (
        <div id="overview" className={`${wrap} scroll-mt-20`}>
          <Reveal className={`${card} grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x`}>
            {stats.map((s) => (
              <div key={s.label} className="p-6 sm:p-8">
                <p className="font-serif text-4xl text-accent sm:text-5xl">{s.value}</p>
                <p className="mt-2 text-sm text-muted">{s.label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      )}

      {/* About */}
      {(profile?.shortBio || profile?.researchInterests?.length) && (
        <Section n={++n} label="About" title="Where hardware meets intelligence." href="/about" linkLabel="Read my story">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
            <Reveal>
              {profile?.shortBio && <p className="text-lg leading-relaxed text-ink/85 sm:text-xl">{profile.shortBio}</p>}
              {home?.education && (
                <p className="mt-6 text-muted">
                  <span className="font-semibold text-ink">{home.education.degree}</span>
                  {home.education.institution ? ` · ${home.education.institution}` : ""}
                </p>
              )}
            </Reveal>
            {profile?.researchInterests?.length ? (
              <Reveal delay={0.1} className={`${card} p-6 sm:p-8`}>
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Research interests</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {profile.researchInterests.map((r) => (
                    <li key={r} className="rounded-full bg-accent-soft px-3 py-1 text-sm text-accent">
                      {r}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}
          </div>
        </Section>
      )}

      {/* Research */}
      {lead && (
        <Section n={++n} label="Research" title="Questions I am working on." href="/research">
          <Reveal>
            <Link href={lead.slug ? `/research/${lead.slug}` : "/research"} className={`${card} group grid gap-8 p-6 transition-transform hover:-translate-y-0.5 sm:p-10 lg:grid-cols-[1.3fr_1fr]`}>
              <div>
                {lead.status && <p className="font-mono text-xs uppercase tracking-[0.2em] text-peach">{lead.status}</p>}
                <h3 className="mt-3 font-serif text-2xl leading-snug text-ink sm:text-3xl">{lead.title}</h3>
                {lead.summary && <p className="mt-4 leading-relaxed text-muted">{lead.summary}</p>}
                {lead.technologies?.length ? <div className="mt-6"><Tags items={lead.technologies} max={8} /></div> : null}
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                  Read the research <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
              {lead.keyResults?.length ? (
                <dl className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {lead.keyResults.slice(0, 4).map((m) => (
                    <div key={m._key} className="rounded-2xl bg-bg p-4">
                      <dt className="text-xs text-muted">{m.label}</dt>
                      <dd className="mt-1 font-serif text-2xl text-ink">{m.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </Link>
          </Reveal>
        </Section>
      )}

      {/* Projects */}
      {home?.projects?.length ? (
        <Section n={++n} label="Selected work" title="Built, tested, put to use." href="/projects" linkLabel="All projects">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {home.projects.map((p, i) => (
              <Reveal key={p._id} delay={(i % 3) * 0.06} className="relative">
                <span aria-hidden className="absolute -top-3 left-5 z-10 rounded-full bg-ink px-2.5 py-0.5 font-mono text-[0.65rem] text-bg">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <WorkCard item={p} base="/projects" label={p.category} />
              </Reveal>
            ))}
          </div>
        </Section>
      ) : null}

      {/* Leadership */}
      {home?.leadership?.length ? (
        <Section n={++n} label="Leadership" title="Bringing people and ideas together." href="/leadership">
          <div className="grid gap-4 md:grid-cols-2">
            {home.leadership.map((l, i) => (
              <Reveal key={l._id} delay={(i % 2) * 0.06} className={`${card} flex items-start gap-4 p-5 sm:p-6`}>
                {l.logo?.url ? (
                  <SanityImg image={l.logo} sizes="48px" className="h-12 w-12 shrink-0 rounded-xl object-contain" />
                ) : (
                  <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent-soft font-serif text-lg text-accent">
                    {l.organization?.[0]}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="font-serif text-lg leading-snug text-ink">{l.role}</h3>
                  <p className="mt-0.5 text-sm text-muted">{l.organization}</p>
                  {formatRange(l.startDate, l.endDate) && <p className="mt-1 font-mono text-xs text-muted">{formatRange(l.startDate, l.endDate)}</p>}
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      ) : null}

      {/* Activities */}
      {home?.activities?.length ? (
        <Section n={++n} label="Activities" title="Events, programs and moments." href="/activities">
          <div className="grid gap-5 sm:grid-cols-3">
            {home.activities.map((a, i) => (
              <Reveal key={a._id} delay={i * 0.06} className={`${card} overflow-hidden`}>
                <SanityImg image={a.image} sizes="(min-width: 640px) 33vw, 100vw" className="aspect-[4/3] w-full object-cover" />
                <div className="p-5">
                  <h3 className="font-serif text-lg leading-snug text-ink">{a.title}</h3>
                  <p className="mt-1 text-sm text-muted">{[a.role, a.organization].filter(Boolean).join(" · ")}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Section>
      ) : null}

      {/* Publications & achievements (shown once added) */}
      {home?.publications?.length || home?.achievements?.length ? (
        <Section n={++n} label="Recognition" title="Papers and milestones.">
          <div className="grid gap-12 lg:grid-cols-2">
            {home?.publications?.length ? (
              <div>
                {home.publications.map((p) => (
                  <PublicationItem key={p._id} pub={p} />
                ))}
              </div>
            ) : null}
            {home?.achievements?.length ? (
              <div>
                {home.achievements.map((a) => (
                  <AchievementItem key={a._id} item={a} compact />
                ))}
              </div>
            ) : null}
          </div>
        </Section>
      ) : null}

      {/* Journey: education and leadership kept as separate tracks */}
      {home?.eduJourney?.length || home?.roleJourney?.length ? (
        <Section n={++n} label="Journey" title="Started with circuits. Kept asking why.">
          {[
            { label: "Education", items: (home?.eduJourney || []) as JourneyItem[] },
            { label: "Leadership & activities", items: (home?.roleJourney || []) as JourneyItem[] },
          ].map((track) =>
            track.items.length ? (
              <div key={track.label} className="mt-10 first:mt-0">
                <h3 className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-muted">{track.label}</h3>
                <ol className="relative grid gap-6 border-l border-line pl-6 sm:grid-cols-2 sm:border-l-0 sm:pl-0 lg:grid-cols-4">
                  {byYear(track.items).map(([year, items], i) => (
                    <Reveal key={year} delay={(i % 4) * 0.05} className="relative sm:border-t sm:border-line sm:pt-5">
                      <span aria-hidden className="absolute -left-[1.85rem] top-1.5 h-2.5 w-2.5 rounded-full bg-peach sm:-top-[5px] sm:left-0" />
                      <p className="font-serif text-2xl text-accent">{year}</p>
                      <ul className="mt-3 space-y-4">
                        {items.map((j) => (
                          <li key={j._id}>
                            <p className="font-semibold leading-snug text-ink">{j.title}</p>
                            {j.org && <p className="mt-0.5 text-sm text-muted">{j.org}</p>}
                            <p className="mt-0.5 font-mono text-xs text-muted">{formatRange(j.startDate, j.endDate, j.expected)}</p>
                          </li>
                        ))}
                      </ul>
                    </Reveal>
                  ))}
                </ol>
              </div>
            ) : null,
          )}
        </Section>
      ) : null}

      {/* Contact */}
      <section className={`${wrap} relative isolate pt-6 pb-4`}>
        {/* Soft colour blobs the glass panel refracts. */}
        <span aria-hidden className="absolute left-[8%] top-[18%] -z-10 h-56 w-56 rounded-full bg-accent opacity-50 blur-3xl" />
        <span aria-hidden className="absolute bottom-[8%] right-[10%] -z-10 h-64 w-64 rounded-full bg-peach opacity-50 blur-3xl" />
        <Reveal className="glass relative overflow-hidden rounded-3xl px-6 py-14 text-center text-ink sm:px-12 sm:py-20">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">Let&apos;s talk</p>
          <h2 className="mx-auto mt-4 max-w-2xl font-serif text-3xl leading-tight sm:text-5xl">Something useful starts with a hello.</h2>
          <p className="mx-auto mt-4 max-w-lg text-muted">Research collaborations, graduate opportunities, design or engineering projects — I&apos;d love to hear from you.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="rounded-full bg-peach px-6 py-3 text-sm font-semibold text-[#1c2340] transition-transform hover:-translate-y-0.5">
              Send a message
            </Link>
            {profile?.email && (
              <a href={`mailto:${profile.email}`} className="glass rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5">
                {profile.email}
              </a>
            )}
          </div>
        </Reveal>
      </section>
    </>
  );
}

type JourneyItem = { _id: string; title: string | null; org?: string | null; startDate: string | null; endDate: string | null; expected?: boolean | null };

// Groups timeline entries by start year so several roles from one year sit together.
function byYear<T extends { startDate: string | null }>(items: T[]) {
  const m = new Map<string, T[]>();
  for (const it of items) {
    const y = it.startDate?.slice(0, 4) || "—";
    m.set(y, [...(m.get(y) || []), it]);
  }
  return [...m];
}
