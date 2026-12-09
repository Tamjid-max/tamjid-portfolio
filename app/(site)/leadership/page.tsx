import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { leadershipQuery } from "@/sanity/lib/queries";
import { Container, PageHeader } from "@/components/ui";
import { RoleList } from "@/components/RoleList";

export const metadata: Metadata = { title: "Leadership", alternates: { canonical: "/leadership" } };

export default async function LeadershipPage() {
  const items = await sanityFetch(leadershipQuery);
  return (
    <>
      <PageHeader eyebrow="Leadership" title="Leadership & service" intro="Roles in student branches, societies and clubs." />
      <Container className="max-w-4xl">
        <RoleList items={items} empty="Leadership roles will appear here." />
      </Container>
    </>
  );
}
