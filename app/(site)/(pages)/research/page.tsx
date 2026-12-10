import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { profileQuery, researchListQuery } from "@/sanity/lib/queries";
import { Container, Empty, PageHeader } from "@/components/ui";
import { WorkCard } from "@/components/cards";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Research", alternates: { canonical: "/research" } };

export default async function ResearchPage() {
  const [items, profile] = await Promise.all([sanityFetch(researchListQuery), sanityFetch(profileQuery)]);
  const interests = profile?.researchInterests?.join(" · ");
  return (
    <>
      <PageHeader eyebrow="Research" title="Research" intro={interests} />
      <Container>
        {items?.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r, i) => (
              <Reveal key={r._id} delay={i * 0.05}>
                <WorkCard item={r} base="/research" label={r.status} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Empty>Research projects will appear here.</Empty>
        )}
      </Container>
    </>
  );
}
