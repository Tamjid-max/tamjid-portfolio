import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/fetch";
import { researchQuery, researchSlugsQuery } from "@/sanity/lib/queries";
import { Detail, DetailSkeleton } from "@/components/Detail";
import { PublicationItem, WorkCard } from "@/components/cards";

export async function generateStaticParams() {
  const slugs = (await sanityFetch(researchSlugsQuery)) || [];
  // Cache Components needs at least one param to validate the route at build time
  return (slugs.length ? slugs : ["__placeholder"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/research/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = await sanityFetch(researchQuery, { slug });
  if (!item) return {};
  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: `/research/${slug}` },
    openGraph: { images: item.coverImage?.url ? [item.coverImage.url] : undefined },
  };
}

async function Research({ params }: Pick<PageProps<"/research/[slug]">, "params">) {
  const { slug } = await params;
  const item = await sanityFetch(researchQuery, { slug });
  if (!item) notFound();

  return (
    <Detail
      back={{ href: "/research", label: "All research" }}
      eyebrow={item.status}
      title={item.title}
      summary={item.summary}
      startDate={item.startDate}
      endDate={item.endDate}
      coverImage={item.coverImage}
      metrics={item.keyResults}
      body={item.body}
      gallery={item.gallery}
      technologies={item.technologies}
      people={item.collaborators}
      links={(item.links || []).filter((l) => l.url && l.label) as { label: string; url: string }[]}
    >
      {item.publications?.length ? (
        <section className="mt-14">
          <h2 className="mb-2 font-serif text-2xl text-ink">Related publications</h2>
          {item.publications.map((p) => (
            <PublicationItem key={p._id} pub={p} />
          ))}
        </section>
      ) : null}
      {item.projects?.length ? (
        <section className="mt-14">
          <h2 className="mb-5 font-serif text-2xl text-ink">Related projects</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {item.projects.map((p) => (
              <WorkCard key={p._id} item={p} base="/projects" label={p.category} />
            ))}
          </div>
        </section>
      ) : null}
    </Detail>
  );
}

export default function ResearchPage({ params }: PageProps<"/research/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Research params={params} />
    </Suspense>
  );
}
