import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { skillsQuery } from "@/sanity/lib/queries";
import { Container, Empty, PageHeader } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Technical skills", alternates: { canonical: "/skills" } };

export default async function SkillsPage() {
  const items = await sanityFetch(skillsQuery);
  return (
    <>
      <PageHeader eyebrow="Skills" title="Technical skills" />
      <Container className="max-w-4xl">
        {items?.length ? (
          <dl>
            {items.map((s) => (
              <Reveal key={s._id} className="grid gap-3 border-b border-line py-6 first:pt-0 last:border-0 sm:grid-cols-[13rem_1fr] sm:gap-8">
                <dt className="font-serif text-lg text-ink">{s.name}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-2">
                    {(s.skills || []).map((k) => (
                      <li key={k} className="rounded-md border border-line bg-surface px-3 py-1 text-sm text-ink">
                        {k}
                      </li>
                    ))}
                  </ul>
                </dd>
              </Reveal>
            ))}
          </dl>
        ) : (
          <Empty>Skills will appear here.</Empty>
        )}
      </Container>
    </>
  );
}
