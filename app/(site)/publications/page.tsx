import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { publicationsQuery } from "@/sanity/lib/queries";
import { Container, Empty, PageHeader } from "@/components/ui";
import { PublicationList } from "./PublicationList";

export const metadata: Metadata = { title: "Publications", alternates: { canonical: "/publications" } };

export default async function PublicationsPage() {
  const items = await sanityFetch(publicationsQuery);
  return (
    <>
      <PageHeader eyebrow="Publications" title="Papers & manuscripts" />
      <Container className="max-w-4xl">
        {items?.length ? <PublicationList items={items} /> : <Empty>Publications will be listed here as they are released.</Empty>}
      </Container>
    </>
  );
}
