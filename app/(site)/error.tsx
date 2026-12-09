"use client";

import { Container } from "@/components/ui";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="max-w-2xl py-28 text-center">
      <h1 className="font-serif text-4xl text-ink">Something went wrong</h1>
      <p className="mt-4 text-muted">This section could not be loaded. Please try again in a moment.</p>
      <button onClick={reset} className="mt-8 rounded-full border border-line px-5 py-2.5 text-sm text-ink hover:border-ink">
        Try again
      </button>
    </Container>
  );
}
