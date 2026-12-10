import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { sanityFetch } from "@/sanity/lib/fetch";
import { profileQuery } from "@/sanity/lib/queries";
import { PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "CV", alternates: { canonical: "/cv" } };

// Opens the CV uploaded in the admin (Profile → CV); until one exists, offers it on request.
export default async function CvPage() {
  const profile = await sanityFetch(profileQuery);
  if (profile?.cvUrl) redirect(profile.cvUrl);
  return (
    <>
      <PageHeader eyebrow="CV" title="Curriculum vitae" intro="My latest CV is available on request." />
      <Link href="/contact" className="inline-flex rounded-full bg-accent px-5 py-3 text-sm font-semibold text-bg">
        Request my CV
      </Link>
    </>
  );
}
