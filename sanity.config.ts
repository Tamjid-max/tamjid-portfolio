"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { presentationTool, defineLocations } from "sanity/presentation";
import { DashboardIcon } from "@sanity/icons/Dashboard";
import { dataset, projectId } from "./sanity/env";
import { schemaTypes, singletonTypes } from "./sanity/schemas";
import { structure } from "./sanity/structure";
import { Dashboard } from "./sanity/components/Dashboard";
import { Assistant } from "./sanity/components/Assistant";
import { History } from "./sanity/components/History";
import { SparklesIcon } from "@sanity/icons/Sparkles";
import { RestoreIcon } from "@sanity/icons/Restore";
import { media } from "sanity-plugin-media";

// Where each content type appears on the public site (used by the Preview tool).
const PAGES: Record<string, { href: string; title: string; detail?: string }> = {
  profile: { href: "/about", title: "About" },
  siteSettings: { href: "/", title: "Home" },
  education: { href: "/education", title: "Education" },
  research: { href: "/research", title: "Research", detail: "/research" },
  publication: { href: "/publications", title: "Publications" },
  project: { href: "/projects", title: "Projects", detail: "/projects" },
  experience: { href: "/experience", title: "Experience" },
  leadership: { href: "/leadership", title: "Leadership" },
  achievement: { href: "/achievements", title: "Achievements" },
  certification: { href: "/certifications", title: "Certifications" },
  skillCategory: { href: "/skills", title: "Skills" },
  activity: { href: "/activities", title: "Activities" },
  talk: { href: "/talks", title: "Talks & workshops" },
};

const locations = Object.fromEntries(
  Object.entries(PAGES).map(([type, page]) => [
    type,
    defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc) => ({
        locations: [
          ...(page.detail && doc?.slug ? [{ title: doc.title || "Detail page", href: `${page.detail}/${doc.slug}` }] : []),
          { title: page.title, href: page.href },
        ],
      }),
    }),
  ]),
);

export default defineConfig({
  name: "default",
  title: "Tamjid Tahmid — Portfolio admin",
  basePath: "/admin",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Singletons can't be created from the "new document" menu
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType) && schemaType !== "message"),
  },
  document: {
    actions: (input, { schemaType }) =>
      singletonTypes.has(schemaType)
        ? input.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : input,
  },
  tools: (prev) => {
    // Order: Dashboard, AI Assistant, Content, Media, Preview, History (Vision is developer-only and hidden).
    const by = (n: string) => prev.find((t) => t.name === n);
    return [
      { name: "dashboard", title: "Dashboard", icon: DashboardIcon, component: Dashboard },
      { name: "assistant", title: "AI Assistant", icon: SparklesIcon, component: Assistant },
      ...[by("structure"), by("media"), by("presentation")].filter((t) => t !== undefined),
      { name: "history", title: "Undo / Redo", icon: RestoreIcon, component: History },
    ];
  },
  plugins: [
    structureTool({ structure, title: "Content" }),
    media(),
    presentationTool({
      title: "Preview",
      previewUrl: { previewMode: { enable: "/api/draft-mode/enable" } },
      resolve: { locations },
    }),
  ],
});
