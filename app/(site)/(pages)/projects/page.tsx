import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { projectListQuery } from "@/sanity/lib/queries";
import { Container, Empty, PageHeader } from "@/components/ui";
import { ProjectGrid } from "./ProjectGrid";

export const metadata: Metadata = { title: "Projects", alternates: { canonical: "/projects" } };

export default async function ProjectsPage() {
  const items = await sanityFetch(projectListQuery);
  return (
    <>
      <PageHeader eyebrow="Projects" title="Engineering projects" intro="Hardware, embedded and machine-learning work built in and outside the lab." />
      <Container>{items?.length ? <ProjectGrid items={items} /> : <Empty>Projects will appear here.</Empty>}</Container>
    </>
  );
}
