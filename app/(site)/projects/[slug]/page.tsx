import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { sanityFetch } from "@/sanity/lib/fetch";
import { projectQuery, projectSlugsQuery } from "@/sanity/lib/queries";
import { Detail, DetailSkeleton } from "@/components/Detail";

export async function generateStaticParams() {
  const slugs = (await sanityFetch(projectSlugsQuery)) || [];
  // Cache Components needs at least one param to validate the route at build time
  return (slugs.length ? slugs : ["__placeholder"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = await sanityFetch(projectQuery, { slug });
  if (!item) return {};
  return {
    title: item.title,
    description: item.summary,
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { images: item.coverImage?.url ? [item.coverImage.url] : undefined },
  };
}

async function Project({ params }: Pick<PageProps<"/projects/[slug]">, "params">) {
  const { slug } = await params;
  const item = await sanityFetch(projectQuery, { slug });
  if (!item) notFound();

  const links = [
    item.repoUrl && { label: "Source code", url: item.repoUrl },
    item.demoUrl && { label: "Demo / video", url: item.demoUrl },
    item.reportUrl && { label: "Report (PDF)", url: item.reportUrl },
  ].filter(Boolean) as { label: string; url: string }[];

  return (
    <Detail
      back={{ href: "/projects", label: "All projects" }}
      eyebrow={item.category}
      title={item.title}
      summary={item.summary}
      startDate={item.startDate}
      endDate={item.endDate}
      coverImage={item.coverImage}
      body={item.body}
      gallery={item.gallery}
      technologies={item.technologies}
      links={links}
    >
      {item.relatedResearch?.length ? (
        <section className="mt-14">
          <h2 className="mb-3 font-serif text-2xl text-ink">Related research</h2>
          <ul className="space-y-2">
            {item.relatedResearch.map((r) => (
              <li key={r.slug}>
                <Link href={`/research/${r.slug}`} className="text-accent underline-offset-4 hover:underline">
                  {r.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Detail>
  );
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Project params={params} />
    </Suspense>
  );
}
