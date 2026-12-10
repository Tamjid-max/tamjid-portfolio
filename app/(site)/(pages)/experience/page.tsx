import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { experienceQuery } from "@/sanity/lib/queries";
import { Container, PageHeader } from "@/components/ui";
import { RoleList } from "@/components/RoleList";

export const metadata: Metadata = { title: "Experience", alternates: { canonical: "/experience" } };

export default async function ExperiencePage() {
  const items = await sanityFetch(experienceQuery);
  return (
    <>
      <PageHeader eyebrow="Experience" title="Professional & research experience" />
      <Container className="max-w-4xl">
        <RoleList items={items} empty="Experience entries will appear here." />
      </Container>
    </>
  );
}
