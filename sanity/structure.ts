import type { StructureResolver } from "sanity/structure";
import { CogIcon } from "@sanity/icons/Cog";
import { UserIcon } from "@sanity/icons/User";

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string, icon: typeof CogIcon) =>
  S.listItem()
    .title(title)
    .id(type)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(type).title(title));

const list = (S: Parameters<StructureResolver>[0], type: string, title: string, sortField = "order", direction: "asc" | "desc" = "asc") =>
  S.documentTypeListItem(type)
    .title(title)
    .child(
      S.documentTypeList(type)
        .title(title)
        .defaultOrdering([
          { field: sortField, direction },
          { field: "_updatedAt", direction: "desc" },
        ]),
    );

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      singleton(S, "profile", "Profile & biography", UserIcon),
      singleton(S, "siteSettings", "Website settings", CogIcon),
      S.divider(),
      list(S, "education", "Education"),
      list(S, "research", "Research"),
      list(S, "publication", "Publications", "year", "desc"),
      list(S, "project", "Projects"),
      list(S, "experience", "Experience", "startDate", "desc"),
      list(S, "leadership", "Leadership", "startDate", "desc"),
      list(S, "achievement", "Achievements", "date", "desc"),
      list(S, "certification", "Certifications", "issueDate", "desc"),
      list(S, "skillCategory", "Technical skills"),
      list(S, "activity", "Activities", "date", "desc"),
      list(S, "talk", "Talks & workshops", "date", "desc"),
      S.divider(),
      list(S, "message", "Inbox (contact form)", "receivedAt", "desc"),
    ]);
