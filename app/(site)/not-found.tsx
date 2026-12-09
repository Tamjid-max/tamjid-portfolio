import Link from "next/link";
import { Container } from "@/components/ui";

export default function NotFound() {
  return (
    <Container className="max-w-2xl py-28 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">404</p>
      <h1 className="mt-4 font-serif text-4xl text-ink">Page not found</h1>
      <p className="mt-4 text-muted">The page you are looking for doesn&apos;t exist or has been moved.</p>
      <Link href="/" className="mt-8 inline-block rounded-full border border-line px-5 py-2.5 text-sm text-ink hover:border-ink">
        Back to home
      </Link>
    </Container>
  );
}
