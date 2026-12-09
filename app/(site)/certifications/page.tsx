import type { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/fetch";
import { certificationsQuery } from "@/sanity/lib/queries";
import { Container, Empty, ExternalLink, PageHeader, Tags } from "@/components/ui";
import { formatMonth } from "@/lib/format";

export const metadata: Metadata = { title: "Certifications", alternates: { canonical: "/certifications" } };

export default async function CertificationsPage() {
  const items = await sanityFetch(certificationsQuery);
  return (
    <>
      <PageHeader eyebrow="Certifications" title="Courses & certifications" />
      <Container className="max-w-5xl">
        {items?.length ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {items.map((c) => (
              <li key={c._id} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
                <p className="font-mono text-xs uppercase tracking-wider text-muted">{formatMonth(c.issueDate)}</p>
                <h2 className="mt-2 font-serif text-lg leading-snug text-ink">{c.name}</h2>
                <p className="mt-0.5 text-sm text-muted">{c.issuer}</p>
                {c.credentialId && <p className="mt-2 font-mono text-xs text-muted">ID: {c.credentialId}</p>}
                <div className="mt-3">
                  <Tags items={c.skills} />
                </div>
                <div className="mt-auto flex gap-4 pt-4">
                  {c.credentialUrl && <ExternalLink href={c.credentialUrl}>Verify</ExternalLink>}
                  {c.fileUrl && <ExternalLink href={c.fileUrl}>Certificate</ExternalLink>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Certifications will appear here.</Empty>
        )}
      </Container>
    </>
  );
}
