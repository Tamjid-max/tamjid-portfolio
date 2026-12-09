import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

// Published-only, token-less client. Safe to import anywhere.
export const client = createClient({
  projectId: projectId || "unconfigured",
  dataset,
  apiVersion,
  useCdn: false, // Next.js cache + webhook revalidation handle caching
  perspective: "published",
});
