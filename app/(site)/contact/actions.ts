"use server";

import { client } from "@/sanity/lib/client";
import { isSanityConfigured } from "@/sanity/env";

export type ContactState = { ok: boolean; message: string; errors?: Partial<Record<"name" | "email" | "subject" | "body", string>> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: real visitors never fill this hidden field
  if (String(form.get("website") || "")) return { ok: true, message: "Thanks — your message has been sent." };

  const data = {
    name: String(form.get("name") || "").trim(),
    email: String(form.get("email") || "").trim(),
    subject: String(form.get("subject") || "").trim(),
    body: String(form.get("body") || "").trim(),
  };

  const errors: ContactState["errors"] = {};
  if (data.name.length < 2 || data.name.length > 100) errors.name = "Please enter your name.";
  if (!EMAIL.test(data.email) || data.email.length > 200) errors.email = "Please enter a valid email address.";
  if (data.subject.length > 150) errors.subject = "Subject is too long (150 characters max).";
  if (data.body.length < 10 || data.body.length > 5000) errors.body = "Message must be between 10 and 5000 characters.";
  if (Object.keys(errors).length) return { ok: false, message: "Please fix the highlighted fields.", errors };

  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!isSanityConfigured || !token) return { ok: false, message: "The contact form is not configured yet. Please try again later." };

  try {
    await client.withConfig({ token }).create({
      // A dotted id keeps the message private: public datasets never serve "path" documents without a token.
      _id: `inbox.${crypto.randomUUID()}`,
      _type: "message",
      ...data,
      subject: data.subject || "(no subject)",
      receivedAt: new Date().toISOString(),
    });
    return { ok: true, message: "Thanks — your message has been sent. I'll reply as soon as I can." };
  } catch (err) {
    console.error("Contact form failed", err);
    return { ok: false, message: "Something went wrong sending your message. Please try again later." };
  }
}
