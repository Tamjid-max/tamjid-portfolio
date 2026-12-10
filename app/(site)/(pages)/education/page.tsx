import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { educationQuery } from "@/sanity/lib/queries";
import { Bullets, Container, Empty, PageHeader, SanityImg, TimelineItem } from "@/components/ui";
import { Reveal } from "@/components/Reveal";
import { formatRange } from "@/lib/format";

export const metadata: Metadata = { title: "Education", alternates: { canonical: "/education" } };

export default async function EducationPage() {
  const items = await sanityFetch(educationQuery);
  return (
    <>
      <PageHeader eyebrow="Education" title="Academic background" />
      <Container className="max-w-4xl">
        {!items?.length ? (
          <Empty>Education entries will appear here.</Empty>
        ) : (
          <ol>
            {items.map((e) => (
              <TimelineItem key={e._id} meta={formatRange(e.startDate, e.endDate, e.expected)}>
                <Reveal className="flex gap-4">
                  {e.logo?.url && <SanityImg image={e.logo} sizes="48px" className="mt-1 h-11 w-11 shrink-0 rounded-md border border-line bg-white object-contain p-1" />}
                  <div>
                    <h2 className="font-serif text-xl leading-snug text-ink">
                      {e.degree}
                      {e.field ? <span className="text-ink/80"> — {e.field}</span> : null}
                    </h2>
                    <p className="mt-0.5 text-muted">
                      {e.institution}
                      {e.location ? ` · ${e.location}` : ""}
                    </p>
                    {e.result && <p className="mt-2 text-sm font-medium text-accent">{e.result}</p>}
                    {e.description && <p className="mt-3 leading-relaxed text-ink/90">{e.description}</p>}
                    <Bullets items={e.highlights} />
                  </div>
                </Reveal>
              </TimelineItem>
            ))}
          </ol>
        )}
      </Container>
    </>
  );
}
