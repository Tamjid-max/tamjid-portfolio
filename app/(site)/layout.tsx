import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DraftTools } from "@/components/DraftTools";
import { sanityFetch } from "@/sanity/lib/fetch";
import { profileQuery, settingsQuery } from "@/sanity/lib/queries";

async function getYear() {
  "use cache";
  return new Date().getFullYear();
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [profile, settings, year] = await Promise.all([sanityFetch(profileQuery), sanityFetch(settingsQuery), getYear()]);
  const name = profile?.name || "Tamjid Tahmid";
  const socials = (profile?.socialLinks || []).filter((s) => s.url);

  return (
    <>
      <Header name={name} />
      <main id="main">{children}</main>
      <Footer name={name} socials={socials} note={settings?.footerNote} year={year} />
      <Suspense>
        <DraftTools />
      </Suspense>
    </>
  );
}
