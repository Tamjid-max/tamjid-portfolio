import type { StructureResolver, StructureBuilder } from "sanity/structure";
import type { ComponentType } from "react";
import { CogIcon } from "@sanity/icons/Cog";
import { UserIcon } from "@sanity/icons/User";
import { BookIcon } from "@sanity/icons/Book";
import { CaseIcon } from "@sanity/icons/Case";
import { UsersIcon } from "@sanity/icons/Users";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { BulbOutlineIcon } from "@sanity/icons/BulbOutline";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { StarIcon } from "@sanity/icons/Star";
import { BookmarkIcon } from "@sanity/icons/Bookmark";
import { WrenchIcon } from "@sanity/icons/Wrench";
import { ActivityIcon } from "@sanity/icons/Activity";
import { MicrophoneIcon } from "@sanity/icons/Microphone";
import { InboxIcon } from "@sanity/icons/Inbox";
import { RocketIcon } from "@sanity/icons/Rocket";

type Icon = ComponentType;

const singleton = (S: StructureBuilder, type: string, title: string, icon: Icon) =>
  S.listItem().title(title).id(type).icon(icon).child(S.document().schemaType(type).documentId(type).title(title));

const list = (S: StructureBuilder, type: string, title: string, icon: Icon, sortField = "order", direction: "asc" | "desc" = "asc") =>
  S.documentTypeListItem(type)
    .title(title)
    .icon(icon)
    .child(
      S.documentTypeList(type)
        .title(title)
        .defaultOrdering([
          { field: sortField, direction },
          { field: "_updatedAt", direction: "desc" },
        ]),
    );

const group = (S: StructureBuilder, id: string, title: string, icon: Icon, items: ReturnType<typeof list>[]) =>
  S.listItem().id(id).title(title).icon(icon).child(S.list().title(title).items(items));

// Grouped the way the website is: About me → Journey → Work → Recognition → Extras.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      singleton(S, "profile", "About me (name, photo, bio, links, CV)", UserIcon),
      group(S, "journey", "Education & leadership", RocketIcon, [
        list(S, "education", "Education", BookIcon, "startDate", "desc"),
        list(S, "leadership", "Leadership & clubs", UsersIcon),
        list(S, "experience", "Work experience", CaseIcon, "startDate", "desc"),
      ]),
      group(S, "work", "Projects & research", ProjectsIcon, [
        list(S, "project", "Projects", ProjectsIcon),
        list(S, "research", "Research", BulbOutlineIcon),
        list(S, "publication", "Publications", DocumentTextIcon, "year", "desc"),
      ]),
      group(S, "recognition", "Awards & certificates", StarIcon, [
        list(S, "achievement", "Achievements & awards", StarIcon, "date", "desc"),
        list(S, "certification", "Certifications", BookmarkIcon, "issueDate", "desc"),
      ]),
      group(S, "extras", "Skills, activities & talks", ActivityIcon, [
        list(S, "skillCategory", "Technical skills", WrenchIcon),
        list(S, "activity", "Activities & events", ActivityIcon, "date", "desc"),
        list(S, "talk", "Talks & workshops", MicrophoneIcon, "date", "desc"),
      ]),
      S.divider(),
      list(S, "message", "Inbox (contact form)", InboxIcon, "receivedAt", "desc"),
      singleton(S, "siteSettings", "Website settings (SEO)", CogIcon),
    ]);
