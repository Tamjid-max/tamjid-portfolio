import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { talksQuery } from "@/sanity/lib/queries";
import { Container, Empty, ExternalLink, PageHeader, TimelineItem } from "@/components/ui";
import { formatDay } from "@/lib/format";

export const metadata: Metadata = { title: "Talks & workshops", alternates: { canonical: "/talks" } };

export default async function TalksPage() {
  const items = await sanityFetch(talksQuery);
  return (
    <>
      <PageHeader eyebrow="Talks" title="Talks & workshops" />
      <Container className="max-w-4xl">
        {items?.length ? (
          <ol>
            {items.map((t) => (
              <TimelineItem key={t._id} meta={formatDay(t.date)}>
                <p className="mb-1 text-xs font-medium uppercase tracking-wider text-accent">{t.type}</p>
                <h2 className="font-serif text-xl leading-snug text-ink">{t.title}</h2>
                <p className="mt-0.5 text-muted">{[t.event, t.location].filter(Boolean).join(" · ")}</p>
                {t.description && <p className="mt-3 leading-relaxed text-ink/90">{t.description}</p>}
                <div className="mt-2 flex gap-4">
                  {t.slidesUrl && <ExternalLink href={t.slidesUrl}>Slides</ExternalLink>}
                  {t.url && <ExternalLink href={t.url}>Event page</ExternalLink>}
                </div>
              </TimelineItem>
            ))}
          </ol>
        ) : (
          <Empty>Talks and workshops will appear here.</Empty>
        )}
      </Container>
    </>
  );
}
