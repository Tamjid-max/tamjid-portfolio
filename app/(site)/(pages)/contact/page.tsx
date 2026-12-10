import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { profileQuery, settingsQuery } from "@/sanity/lib/queries";
import { Container, PageHeader } from "@/components/ui";
import { ContactForm } from "./ContactForm";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const [profile, settings] = await Promise.all([sanityFetch(profileQuery), sanityFetch(settingsQuery)]);
  const socials = (profile?.socialLinks || []).filter((s) => s.url);
  const formEnabled = settings?.contactFormEnabled !== false;

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Get in touch"
        intro="I'm happy to hear about research collaborations, graduate opportunities and engineering projects."
      />
      <Container className="grid gap-14 md:grid-cols-[1fr_16rem]">
        <div className="max-w-2xl">{formEnabled ? <ContactForm /> : <p className="text-muted">Please reach out through the links on this page.</p>}</div>
        <aside className="space-y-6 text-sm">
          {profile?.email && (
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-muted">Email</h2>
              <a href={`mailto:${profile.email}`} className="mt-1 block break-all text-accent hover:underline">
                {profile.email}
              </a>
            </div>
          )}
          {profile?.location && (
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-muted">Location</h2>
              <p className="mt-1 text-ink">{profile.location}</p>
            </div>
          )}
          {socials.length > 0 && (
            <div>
              <h2 className="font-mono text-xs uppercase tracking-wider text-muted">Elsewhere</h2>
              <ul className="mt-1 space-y-1">
                {socials.map((s) => (
                  <li key={s.url}>
                    <a href={s.url!} target="_blank" rel="noopener noreferrer me" className="text-accent hover:underline">
                      {s.platform}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </Container>
    </>
  );
}
