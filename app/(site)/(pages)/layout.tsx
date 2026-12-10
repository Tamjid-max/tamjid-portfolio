import { Sidebar } from "@/components/Sidebar";
import { sanityFetch } from "@/sanity/lib/fetch";
import { profileQuery } from "@/sanity/lib/queries";

// Inner pages: academic-homepage style with the profile sidebar beside the content.
export default async function PagesLayout({ children }: { children: React.ReactNode }) {
  const profile = await sanityFetch(profileQuery);
  return (
    <div className="mx-auto w-full max-w-7xl gap-12 px-5 pt-6 sm:px-8 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:pt-10 xl:gap-16">
      <Sidebar
        p={{
          name: profile?.name || "Tamjid Tahmid",
          headline: profile?.headline,
          affiliation: profile?.affiliation,
          location: profile?.location,
          email: profile?.email,
          cvUrl: profile?.cvUrl,
          photo: profile?.heroPortrait?.url ? profile.heroPortrait : profile?.photo,
          socials: (profile?.socialLinks || []).filter((s) => s.url),
        }}
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
