import Link from "next/link";
import { sanityFetch } from "@/sanity/lib/fetch";
import { homeQuery, profileQuery } from "@/sanity/lib/queries";
import { AchievementItem, PublicationItem, WorkCard } from "@/components/cards";
import { Container, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { HeroOrb } from "@/components/HeroOrb";
import { formatMonth } from "@/lib/format";

export default async function HomePage() {
  const [profile, home] = await Promise.all([sanityFetch(profileQuery), sanityFetch(homeQuery)]);
  const name = profile?.name || "Tamjid Tahmid";
  const edu = home?.education;
  const firstName = name.split(/\s+/)[0];

  return (
    <>
      <Container className="grid items-center pt-6 pb-16 sm:pt-10 lg:pt-4 xl:grid-cols-[minmax(0,1fr)_18rem] xl:gap-6">
        <Reveal>
          <h1 className="font-serif text-5xl leading-[1.08] text-ink sm:text-6xl">
            Hey, I&apos;m{" "}
            <span className="relative inline-block text-accent">
              {firstName}
              <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full text-peach">
                <path d="M2 8c30-6 60-6 95-2s70 4 101-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          {profile?.headline && <p className="mt-7 max-w-2xl text-xl leading-snug text-ink/85 sm:text-[1.6rem]">{profile.headline}</p>}
          {profile?.shortBio && <p className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-muted">{profile.shortBio}</p>}
          {profile?.seeking && (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-sm text-accent">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
              {profile.seeking}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/research" className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-bg shadow-sm transition-transform hover:-translate-y-0.5">
              Explore my research
            </Link>
            <Link href="/contact" className="rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5">
              Get in touch
            </Link>
            {profile?.cvUrl && (
              <a href={`${profile.cvUrl}?dl=Tamjid-Tahmid-CV.pdf`} className="px-2 py-2.5 text-sm font-semibold text-accent underline-offset-4 hover:underline">
                Download CV
              </a>
            )}
          </div>
        </Reveal>
        <HeroOrb className="hidden w-full xl:block" />
      </Container>

      {(profile?.researchInterests?.length || edu) && (
        <Container className="pb-20">
          <Reveal className="grid gap-10 rounded-3xl bg-surface p-6 shadow-[0_1px_0_var(--line),0_8px_30px_-12px_rgb(30_40_90/0.15)] sm:p-8 md:grid-cols-[1fr_1.4fr]">
            {edu && (
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Education</h2>
                <p className="mt-3 font-serif text-xl text-ink">
                  {edu.degree}
                  {edu.field ? ` in ${edu.field}` : ""}
                </p>
                <p className="mt-1 text-muted">{edu.institution}</p>
                {edu.endDate && (
                  <p className="mt-1 text-sm text-muted">
                    {edu.expected ? "Expected " : ""}
                    {formatMonth(edu.endDate)}
                  </p>
                )}
              </div>
            )}
            {profile?.researchInterests?.length ? (
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">Research interests</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {profile.researchInterests.map((r) => (
                    <li key={r} className="rounded-full border border-line px-3 py-1 text-sm text-ink">
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Reveal>
        </Container>
      )}

      {home?.research?.length ? (
        <Container className="pb-20">
          <SectionHeading title="Selected research" href="/research" />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {home.research.map((r, i) => (
              <Reveal key={r._id} delay={i * 0.05}>
                <WorkCard item={r} base="/research" label={r.status} />
              </Reveal>
            ))}
          </div>
        </Container>
      ) : null}

      {home?.projects?.length ? (
        <Container className="pb-20">
          <SectionHeading title="Projects" href="/projects" />
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {home.projects.map((p, i) => (
              <Reveal key={p._id} delay={i * 0.05}>
                <WorkCard item={p} base="/projects" label={p.category} />
              </Reveal>
            ))}
          </div>
        </Container>
      ) : null}

      {(home?.publications?.length || home?.achievements?.length) ? (
        <Container className="grid gap-16 pb-8 lg:grid-cols-2">
          {home?.publications?.length ? (
            <section>
              <SectionHeading title="Publications" href="/publications" />
              {home.publications.map((p) => (
                <PublicationItem key={p._id} pub={p} />
              ))}
            </section>
          ) : null}
          {home?.achievements?.length ? (
            <section>
              <SectionHeading title="Recent achievements" href="/achievements" />
              {home.achievements.map((a) => (
                <AchievementItem key={a._id} item={a} compact />
              ))}
            </section>
          ) : null}
        </Container>
      ) : null}
    </>
  );
}
