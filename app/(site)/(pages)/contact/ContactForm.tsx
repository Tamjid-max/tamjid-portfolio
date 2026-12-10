"use client";

import { useActionState } from "react";
import { sendMessage, type ContactState } from "./actions";

const field = "mt-1.5 w-full rounded-md border border-line bg-surface px-3.5 py-2.5 text-ink focus:border-accent focus:outline-none aria-[invalid=true]:border-red-500";

export function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { ok: false, message: "" });
  const err = state.errors || {};

  if (state.ok) {
    return (
      <p role="status" className="rounded-2xl border border-line bg-accent-soft p-6 text-accent">
        {state.message}
      </p>
    );
  }

  return (
    <form action={action} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" error={err.name}>
          <input id="name" name="name" required maxLength={100} autoComplete="name" className={field} aria-invalid={!!err.name} aria-describedby={err.name ? "name-error" : undefined} />
        </Field>
        <Field label="Email" name="email" error={err.email}>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={field} aria-invalid={!!err.email} aria-describedby={err.email ? "email-error" : undefined} />
        </Field>
      </div>
      <Field label="Subject" name="subject" error={err.subject} optional>
        <input id="subject" name="subject" maxLength={150} className={field} aria-invalid={!!err.subject} />
      </Field>
      <Field label="Message" name="body" error={err.body}>
        <textarea id="body" name="body" required rows={6} minLength={10} maxLength={5000} className={field} aria-invalid={!!err.body} aria-describedby={err.body ? "body-error" : undefined} />
      </Field>
      <div aria-hidden className="absolute -left-[9999px]">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state.message && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.message}
        </p>
      )}
      <button type="submit" disabled={pending} className="rounded-full bg-ink px-6 py-2.5 text-sm text-bg transition-opacity hover:opacity-85 disabled:opacity-50">
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

function Field({ label, name, error, optional, children }: { label: string; name: string; error?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium text-ink">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-1 text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
