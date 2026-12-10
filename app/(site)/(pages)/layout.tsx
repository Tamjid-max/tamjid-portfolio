import { Sidebar } from "@/components/Sidebar";
import { sanityFetch } from "@/sanity/lib/fetch";
import { profileQuery } from "@/sanity/lib/queries";

// Inner pages: academic-homepage style with the profile sidebar beside the content.
export default async function PagesLayout({ children }: { children: React.ReactNode }) {
  const profile = await sanityFetch(profileQuery);
  const hero = profile?.heroPortrait;
  const hs = profile?.heroHotspot;
  let photo = hero?.url ? hero : profile?.photo;
  // Centre the round avatar on the hero portrait's hotspot (set in admin) with a square crop.
  if (hero?.url && hs?.x != null && hs?.y != null && hero.width && hero.height) {
    const side = Math.round(Math.min(hero.width, hero.height) * 0.7);
    const x = Math.max(0, Math.min(hero.width - side, Math.round(hs.x * hero.width - side / 2)));
    const y = Math.max(0, Math.min(hero.height - side, Math.round(hs.y * hero.height - side / 2)));
    photo = { ...hero, url: `${hero.url}?rect=${x},${y},${side},${side}`, width: side, height: side };
  }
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
          photo,
          socials: (profile?.socialLinks || []).filter((s) => s.url),
        }}
      />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
