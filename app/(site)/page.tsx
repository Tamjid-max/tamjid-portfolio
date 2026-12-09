import Link from "next/link";
import { sanityFetch } from "@/sanity/lib/fetch";
import { homeQuery, profileQuery } from "@/sanity/lib/queries";
import { AchievementItem, PublicationItem, WorkCard } from "@/components/cards";
import { Container, SanityImg, SectionHeading } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { formatMonth } from "@/lib/format";

export default async function HomePage() {
  const [profile, home] = await Promise.all([sanityFetch(profileQuery), sanityFetch(homeQuery)]);
  const name = profile?.name || "Tamjid Tahmid";
  const edu = home?.education;
  const socials = (profile?.socialLinks || []).filter((s) => s.url);

  return (
    <>
      <Container className="grid items-center gap-12 pt-16 pb-20 sm:pt-24 md:grid-cols-[1fr_17rem] lg:grid-cols-[1fr_20rem] lg:gap-20">
        <Reveal>
          {profile?.affiliation && <p className="mb-5 font-mono text-xs uppercase tracking-[0.18em] text-accent">{profile.affiliation}</p>}
          <h1 className="font-serif text-5xl leading-[1.05] tracking-tight text-ink sm:text-6xl">{name}</h1>
          {profile?.headline && <p className="mt-5 max-w-2xl text-xl leading-snug text-ink/85 sm:text-2xl">{profile.headline}</p>}
          {profile?.shortBio && <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed text-muted">{profile.shortBio}</p>}
          {profile?.seeking && (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-soft px-3.5 py-1.5 text-sm text-accent">
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
              {profile.seeking}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {profile?.cvUrl && (
              <a href={`${profile.cvUrl}?dl=Tamjid-Tahmid-CV.pdf`} className="rounded-full bg-ink px-5 py-2.5 text-sm text-bg transition-opacity hover:opacity-85">
                Download CV
              </a>
            )}
            <Link href="/contact" className="rounded-full border border-line px-5 py-2.5 text-sm text-ink transition-colors hover:border-ink">
              Get in touch
            </Link>
            {socials.map((s) => (
              <a key={s.url} href={s.url!} target="_blank" rel="noopener noreferrer me" className="px-2 py-2.5 text-sm text-muted hover:text-accent">
                {s.platform}
              </a>
            ))}
          </div>
        </Reveal>
        {profile?.photo?.url && (
          <Reveal delay={0.1} className="order-first md:order-none">
            <SanityImg
              image={profile.photo}
              priority
              sizes="(min-width: 1024px) 320px, (min-width: 768px) 272px, 200px"
              className="aspect-[4/5] w-48 rounded-lg border border-line object-cover md:w-full"
            />
          </Reveal>
        )}
      </Container>

      {(profile?.researchInterests?.length || edu) && (
        <Container className="pb-20">
          <Reveal className="grid gap-10 rounded-lg border border-line bg-surface p-6 sm:p-8 md:grid-cols-[1fr_1.4fr]">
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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
