import "server-only";
import type { ClientReturn, QueryParams } from "next-sanity";
import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import { isSanityConfigured } from "../env";
import { client } from "./client";

export const readToken = process.env.SANITY_API_READ_TOKEN || "";

/**
 * Cached content fetch. Published content is cached and tagged "sanity";
 * the /api/revalidate webhook invalidates the tag when anything is published.
 * In draft mode (Studio preview) Next.js bypasses the cache and we read drafts.
 */
export async function sanityFetch<const Q extends string>(query: Q, params: QueryParams = {}): Promise<ClientReturn<Q> | null> {
  "use cache";
  cacheTag("sanity");
  cacheLife("hours"); // safety net if a webhook is ever missed

  if (!isSanityConfigured) return null;

  const { isEnabled: preview } = await draftMode();
  if (preview && readToken) {
    return client.withConfig({ token: readToken, perspective: "drafts", useCdn: false }).fetch(query, params);
  }
  return client.fetch(query, params);
}
