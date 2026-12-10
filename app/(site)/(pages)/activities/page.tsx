import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { activitiesQuery } from "@/sanity/lib/queries";
import { Container, Empty, ExternalLink, PageHeader, SanityImg, TimelineItem } from "@/components/ui";
import { formatRange } from "@/lib/format";

export const metadata: Metadata = { title: "Activities", alternates: { canonical: "/activities" } };

export default async function ActivitiesPage() {
  const items = await sanityFetch(activitiesQuery);
  return (
    <>
      <PageHeader eyebrow="Activities" title="Activities & involvement" />
      <Container className="max-w-4xl">
        {items?.length ? (
          <ol>
            {items.map((a) => (
              <TimelineItem key={a._id} meta={formatRange(a.date, a.date)}>
                <div className="flex gap-5">
                  <div className="flex-1">
                    <h2 className="font-serif text-xl leading-snug text-ink">{a.title}</h2>
                    <p className="mt-0.5 text-muted">{[a.role, a.organization].filter(Boolean).join(" · ")}</p>
                    {a.description && <p className="mt-3 leading-relaxed text-ink/90">{a.description}</p>}
                    {a.url && (
                      <div className="mt-2">
                        <ExternalLink href={a.url}>More</ExternalLink>
                      </div>
                    )}
                  </div>
                  {a.image?.url && <SanityImg image={a.image} sizes="160px" className="h-24 w-32 shrink-0 rounded-md border border-line object-cover sm:h-28 sm:w-40" />}
                </div>
              </TimelineItem>
            ))}
          </ol>
        ) : (
          <Empty>Activities will appear here.</Empty>
        )}
      </Container>
    </>
  );
}
