import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DraftTools } from "@/components/DraftTools";
import { Sidebar } from "@/components/Sidebar";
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
      <div className="mx-auto w-full max-w-7xl gap-12 px-5 pt-6 sm:px-8 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:pt-10 xl:gap-16">
        <Sidebar
          p={{
            name,
            headline: profile?.headline,
            affiliation: profile?.affiliation,
            location: profile?.location,
            email: profile?.email,
            cvUrl: profile?.cvUrl,
            photo: profile?.photo,
            socials,
          }}
        />
        <main id="main" className="min-w-0">
          {children}
        </main>
      </div>
      <Footer name={name} socials={socials} note={settings?.footerNote} year={year} />
      <Suspense>
        <DraftTools />
      </Suspense>
    </>
  );
}
