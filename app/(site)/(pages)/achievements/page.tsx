import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { achievementsQuery } from "@/sanity/lib/queries";
import { Container, Empty, PageHeader } from "@/components/ui";
import { AchievementItem } from "@/components/cards";

export const metadata: Metadata = { title: "Achievements", alternates: { canonical: "/achievements" } };

export default async function AchievementsPage() {
  const items = await sanityFetch(achievementsQuery);
  return (
    <>
      <PageHeader eyebrow="Achievements" title="Awards & honours" />
      <Container className="max-w-4xl">
        {items?.length ? items.map((a) => <AchievementItem key={a._id} item={a} />) : <Empty>Achievements will appear here.</Empty>}
      </Container>
    </>
  );
}
