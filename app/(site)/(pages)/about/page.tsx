import { Hobbies } from "@/components/Hobbies";
import type { Metadata } from "next";
import Link from "next/link";
import { sanityFetch } from "@/sanity/lib/fetch";
import { profileQuery } from "@/sanity/lib/queries";
import { Container, Empty, PageHeader, SanityImg } from "@/components/ui";
import { RichText } from "@/components/RichText";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };

export default async function AboutPage() {
  const profile = await sanityFetch(profileQuery);
  const hasBio = Boolean(profile?.bio?.length || profile?.shortBio);

  return (
    <>
      <PageHeader eyebrow="About" title={profile?.name || "About me"} intro={profile?.headline} />
      <Container className="grid gap-12 md:grid-cols-[1fr_16rem] lg:gap-20">
        <div className="max-w-2xl">
          {profile?.bio?.length ? (
            <RichText value={profile.bio} />
          ) : profile?.shortBio ? (
            <p className="text-[1.05rem] leading-relaxed">{profile.shortBio}</p>
          ) : null}
          {!hasBio && <Empty>Biography coming soon.</Empty>}

          {profile?.researchInterests?.length ? (
            <section className="mt-14">
              <h2 className="mb-4 font-serif text-2xl text-ink">Research interests</h2>
              <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {profile.researchInterests.map((r) => (
                  <li key={r} className="border-b border-line py-2 text-ink">
                    {r}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {profile?.hobbies?.length ? (
            <section className="mt-14">
              <h2 className="mb-2 font-serif text-2xl text-ink">Hobbies</h2>
              <Hobbies items={profile.hobbies} />
            </section>
          ) : null}
        </div>

        <aside className="space-y-6 md:pt-1">
          {profile?.photo?.url && (
            <SanityImg image={profile.photo} sizes="256px" className="aspect-[4/5] w-full max-w-64 rounded-2xl border border-line object-cover" />
          )}
          <dl className="space-y-4 text-sm">
            {profile?.affiliation && (
              <div>
                <dt className="font-mono text-xs uppercase tracking-wider text-muted">Affiliation</dt>
                <dd className="mt-1 text-ink">{profile.affiliation}</dd>
              </div>
            )}
            {profile?.location && (
              <div>
                <dt className="font-mono text-xs uppercase tracking-wider text-muted">Location</dt>
                <dd className="mt-1 text-ink">{profile.location}</dd>
              </div>
            )}
          </dl>
          <div className="flex flex-col gap-2">
            {profile?.cvUrl && (
              <a href={`${profile.cvUrl}?dl=Tamjid-Tahmid-CV.pdf`} className="rounded-full bg-ink px-5 py-2.5 text-center text-sm text-bg hover:opacity-85">
                Download CV
              </a>
            )}
            <Link href="/contact" className="rounded-full border border-line px-5 py-2.5 text-center text-sm text-ink hover:border-ink">
              Contact
            </Link>
          </div>
        </aside>
      </Container>
    </>
  );
}
