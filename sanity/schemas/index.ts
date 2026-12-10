import { BookIcon } from "@sanity/icons/Book";
import { CaseIcon } from "@sanity/icons/Case";
import { CogIcon } from "@sanity/icons/Cog";
import { DocumentTextIcon } from "@sanity/icons/DocumentText";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { BulbOutlineIcon } from "@sanity/icons/BulbOutline";
import { StarIcon } from "@sanity/icons/Star";
import { UserIcon } from "@sanity/icons/User";
import { UsersIcon } from "@sanity/icons/Users";
import { ActivityIcon } from "@sanity/icons/Activity";
import { CommentIcon } from "@sanity/icons/Comment";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { WrenchIcon } from "@sanity/icons/Wrench";
import { BookmarkIcon as CertificateIcon } from "@sanity/icons/Bookmark";
import { defineArrayMember, defineField, defineType } from "sanity";
import {
  dateRangeFields,
  featuredField,
  fileField,
  imageField,
  linksField,
  orderField,
  richText,
  slugField,
  tagsField,
  urlField,
} from "./fields";

const year = (d?: string) => (d ? d.slice(0, 4) : "");
const range = (s?: string, e?: string) => (s ? `${year(s)} – ${e ? year(e) : "Present"}` : "");

const siteSettings = defineType({
  name: "siteSettings",
  title: "Website settings",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({ name: "title", title: "Website title", type: "string", validation: (r) => r.required().max(70) }),
    defineField({
      name: "description",
      title: "Search engine description",
      type: "text",
      rows: 3,
      validation: (r) => r.required().max(180),
    }),
    defineField({ name: "keywords", title: "Keywords", type: "array", of: [{ type: "string" }], options: { layout: "tags" } }),
    imageField("ogImage", "Social sharing image (1200×630)"),
    defineField({
      name: "contactFormEnabled",
      title: "Enable contact form",
      type: "boolean",
      initialValue: true,
    }),
    defineField({ name: "footerNote", title: "Footer note", type: "string" }),
  ],
  preview: { prepare: () => ({ title: "Website settings" }) },
});

const profile = defineType({
  name: "profile",
  title: "Profile",
  type: "document",
  icon: UserIcon,
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "about", title: "Biography" },
    { name: "contact", title: "Contact & social" },
  ],
  fields: [
    defineField({ name: "name", type: "string", group: "basics", validation: (r) => r.required() }),
    defineField({
      name: "headline",
      title: "Headline",
      type: "string",
      group: "basics",
      description: 'One line under your name, e.g. "EEE undergraduate researching AIoT and embedded ML".',
      validation: (r) => r.max(140),
    }),
    defineField({ name: "affiliation", type: "string", group: "basics" }),
    defineField({ name: "location", type: "string", group: "basics" }),
    { ...imageField("photo", "Profile photo"), group: "basics" },
    {
      ...imageField("heroPortrait", "Hero portrait (cut-out)"),
      group: "basics",
      description: "Optional. A PNG of you with a transparent background — the home page turns it into the animated dot portrait. Without it, the profile photo is used with a soft fade.",
    },
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "string",
      group: "basics",
      description: 'Small line above your name on the home page, e.g. "Engineer · Researcher · Designer".',
      validation: (r) => r.max(60),
    }),
    { ...fileField("cv", "CV (PDF)"), group: "basics" },
    defineField({
      name: "shortBio",
      title: "Short introduction",
      type: "text",
      rows: 4,
      group: "about",
      description: "Shown on the home page.",
      validation: (r) => r.max(600),
    }),
    { ...richText("bio", "Full biography"), group: "about" },
    defineField({
      name: "researchInterests",
      title: "Research interests",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      group: "about",
    }),
    defineField({
      name: "hobbies",
      title: "Hobbies",
      type: "array",
      group: "about",
      description: 'Each hobby can list sub-areas, e.g. "Content creation" -> Videography, Photography.',
      of: [
        defineArrayMember({
          type: "object",
          name: "hobby",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "items", title: "Sub-areas", type: "array", of: [{ type: "string" }], options: { layout: "tags" } }),
          ],
          preview: { select: { title: "title", items: "items" }, prepare: ({ title, items }) => ({ title, subtitle: (items || []).join(", ") }) },
        }),
      ],
    }),
    defineField({
      name: "seeking",
      title: "Currently seeking",
      type: "string",
      group: "about",
      description: 'Optional, e.g. "MSc/PhD positions starting Fall 2028".',
    }),
    defineField({
      name: "email",
      title: "Public email",
      type: "string",
      group: "contact",
      validation: (r) => r.email(),
    }),
    defineField({ name: "showEmail", title: "Show email publicly", type: "boolean", initialValue: false, group: "contact" }),
    defineField({
      name: "socialLinks",
      title: "Social & academic profiles",
      type: "array",
      group: "contact",
      of: [
        defineArrayMember({
          type: "object",
          name: "social",
          fields: [
            defineField({
              name: "platform",
              type: "string",
              options: {
                list: ["GitHub", "LinkedIn", "Google Scholar", "ORCID", "ResearchGate", "X", "YouTube", "Website", "Other"],
              },
              validation: (r) => r.required(),
            }),
            defineField({
              name: "url",
              type: "url",
              validation: (r) => r.required().uri({ scheme: ["http", "https"] }),
            }),
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        }),
      ],
    }),
  ],
  preview: { select: { title: "name", subtitle: "headline", media: "photo" } },
});

const education = defineType({
  name: "education",
  title: "Education",
  type: "document",
  icon: BookIcon,
  fields: [
    defineField({ name: "degree", type: "string", validation: (r) => r.required() }),
    defineField({ name: "field", title: "Field / group", type: "string" }),
    defineField({ name: "institution", type: "string" }),
    defineField({ name: "location", type: "string" }),
    ...dateRangeFields(false),
    defineField({ name: "expected", title: "End date is expected", type: "boolean", initialValue: false }),
    defineField({ name: "result", title: "Result (GPA/CGPA)", type: "string" }),
    defineField({ name: "description", type: "text", rows: 3 }),
    defineField({ name: "highlights", type: "array", of: [{ type: "string" }] }),
    imageField("logo", "Institution logo"),
    orderField,
  ],
  orderings: [{ title: "Display order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: {
    select: { title: "degree", subtitle: "institution", media: "logo" },
  },
});

const research = defineType({
  name: "research",
  title: "Research",
  type: "document",
  icon: BulbOutlineIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({
      name: "summary",
      type: "text",
      rows: 4,
      description: "Two or three sentences shown on cards.",
      validation: (r) => r.required().max(500),
    }),
    defineField({
      name: "status",
      type: "string",
      options: { list: ["Ongoing", "Completed", "Under review", "Published"], layout: "radio" },
      initialValue: "Ongoing",
    }),
    ...dateRangeFields(false),
    tagsField(),
    defineField({
      name: "keyResults",
      title: "Key results",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "metric",
          fields: [
            defineField({ name: "label", type: "string", validation: (r) => r.required() }),
            defineField({ name: "value", type: "string", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),
    defineField({ name: "collaborators", title: "Supervisors / collaborators", type: "array", of: [{ type: "string" }] }),
    imageField("coverImage", "Cover image"),
    richText(),
    defineField({ name: "gallery", type: "array", of: [imageField("image", "Image")] }),
    linksField,
    featuredField,
    orderField,
  ],
  preview: {
    select: { title: "title", subtitle: "status", media: "coverImage" },
  },
});

const publication = defineType({
  name: "publication",
  title: "Publications",
  type: "document",
  icon: DocumentTextIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "authors",
      type: "array",
      of: [{ type: "string" }],
      description: "In publication order. Your own name is highlighted automatically.",
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: "type",
      type: "string",
      options: { list: ["Journal", "Conference", "Preprint", "Book chapter", "Thesis", "Poster"] },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "status",
      type: "string",
      options: { list: ["Published", "Accepted", "Under review", "In preparation"] },
      initialValue: "Published",
    }),
    defineField({ name: "venue", title: "Journal / conference", type: "string" }),
    defineField({
      name: "year",
      type: "number",
      validation: (r) => r.integer().min(1990).max(2100),
    }),
    defineField({ name: "doi", title: "DOI", type: "string", description: "e.g. 10.1109/XXXX.2026.1234567" }),
    urlField("url", "Paper link"),
    fileField("pdf", "PDF"),
    defineField({ name: "abstract", type: "text", rows: 6 }),
    defineField({ name: "research", title: "Related research", type: "reference", to: [{ type: "research" }] }),
    featuredField,
    orderField,
  ],
  orderings: [{ title: "Year", name: "year", by: [{ field: "year", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "venue" } },
});

const project = defineType({
  name: "project",
  title: "Projects",
  type: "document",
  icon: ProjectsIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "summary", type: "text", rows: 3, validation: (r) => r.required().max(400) }),
    defineField({
      name: "category",
      type: "string",
      options: { list: ["Embedded Systems", "AI / ML", "IoT", "Signal Processing", "Communication", "Power & Energy", "Software", "Other"] },
    }),
    ...dateRangeFields(false),
    tagsField(),
    imageField("coverImage", "Cover image"),
    richText(),
    defineField({ name: "gallery", type: "array", of: [imageField("image", "Image")] }),
    urlField("repoUrl", "Source code (GitHub)"),
    urlField("demoUrl", "Demo / video"),
    fileField("report", "Report / document (PDF)"),
    defineField({
      name: "relatedResearch",
      title: "Related research",
      type: "array",
      of: [{ type: "reference", to: [{ type: "research" }] }],
    }),
    featuredField,
    orderField,
  ],
  preview: { select: { title: "title", subtitle: "category", media: "coverImage" } },
});

const timelineDoc = (name: string, title: string, icon: typeof CaseIcon, roleTitle = "Role") =>
  defineType({
    name,
    title,
    type: "document",
    icon,
    fields: [
      defineField({ name: "role", title: roleTitle, type: "string", validation: (r) => r.required() }),
      defineField({ name: "organization", type: "string", validation: (r) => r.required() }),
      ...(name === "experience"
        ? [
            defineField({
              name: "type",
              title: "Type",
              type: "string",
              options: { list: ["Internship", "Research assistant", "Teaching assistant", "Part-time", "Full-time", "Freelance", "Volunteer"] },
            }),
          ]
        : []),
      defineField({ name: "location", type: "string" }),
      ...dateRangeFields(false),
      defineField({ name: "description", type: "text", rows: 3 }),
      defineField({ name: "highlights", type: "array", of: [{ type: "string" }] }),
      urlField("url", "Organization website"),
      { ...linksField, title: "Other links", description: "Facebook, LinkedIn and other pages of the organization." },
      imageField("logo", "Logo"),
      orderField,
    ],
    preview: {
      select: { title: "role", org: "organization", s: "startDate", e: "endDate", media: "logo" },
      prepare: ({ title, org, s, e, media }) => ({ title, subtitle: [org, range(s, e)].filter(Boolean).join(" · "), media }),
    },
  });

const achievement = defineType({
  name: "achievement",
  title: "Achievements",
  type: "document",
  icon: StarIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "issuer", title: "Awarded by / organizer", type: "string" }),
    defineField({ name: "date", type: "date", validation: (r) => r.required() }),
    defineField({
      name: "category",
      type: "string",
      options: { list: ["Award", "Competition", "Scholarship", "Honor", "Grant", "Other"] },
    }),
    defineField({ name: "description", type: "text", rows: 3 }),
    imageField(),
    urlField(),
    featuredField,
    orderField,
  ],
  preview: { select: { title: "title", subtitle: "issuer", media: "image" } },
});

const certification = defineType({
  name: "certification",
  title: "Certifications",
  type: "document",
  icon: CertificateIcon,
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "issuer", type: "string", validation: (r) => r.required() }),
    defineField({ name: "issueDate", title: "Issue date", type: "date" }),
    defineField({ name: "credentialId", title: "Credential ID", type: "string" }),
    urlField("credentialUrl", "Verification link"),
    fileField("certificate", "Certificate (PDF or image)", ".pdf,image/*"),
    tagsField("skills", "Skills covered"),
    orderField,
  ],
  preview: { select: { title: "name", subtitle: "issuer" } },
});

const skillCategory = defineType({
  name: "skillCategory",
  title: "Technical skills",
  type: "document",
  icon: WrenchIcon,
  fields: [
    defineField({ name: "name", title: "Category name", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "skills",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
      validation: (r) => r.required().min(1),
    }),
    orderField,
  ],
  preview: { select: { title: "name" } },
});

const activity = defineType({
  name: "activity",
  title: "Activities",
  type: "document",
  icon: ActivityIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "organization", type: "string" }),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "date", type: "date" }),
    defineField({ name: "description", type: "text", rows: 3 }),
    imageField(),
    urlField(),
    orderField,
  ],
  preview: { select: { title: "title", subtitle: "organization", media: "image" } },
});

const talk = defineType({
  name: "talk",
  title: "Talks & workshops",
  type: "document",
  icon: CommentIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "type",
      type: "string",
      options: { list: ["Talk", "Workshop", "Seminar", "Poster", "Panel", "Attended workshop"] },
      validation: (r) => r.required(),
    }),
    defineField({ name: "event", type: "string", validation: (r) => r.required() }),
    defineField({ name: "date", type: "date", validation: (r) => r.required() }),
    defineField({ name: "location", type: "string" }),
    defineField({ name: "description", type: "text", rows: 3 }),
    fileField("slides", "Slides (PDF)"),
    urlField(),
    imageField(),
    orderField,
  ],
  preview: { select: { title: "title", subtitle: "event", media: "image" } },
});

const message = defineType({
  name: "message",
  title: "Inbox",
  type: "document",
  icon: EnvelopeIcon,
  readOnly: true,
  fields: [
    defineField({ name: "name", type: "string" }),
    defineField({ name: "email", type: "string" }),
    defineField({ name: "subject", type: "string" }),
    defineField({ name: "body", title: "Message", type: "text" }),
    defineField({ name: "receivedAt", type: "datetime" }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "receivedAt", direction: "desc" }] }],
  preview: { select: { title: "subject", subtitle: "name" } },
});

export const schemaTypes = [
  siteSettings,
  profile,
  education,
  research,
  publication,
  project,
  timelineDoc("experience", "Experience", CaseIcon),
  timelineDoc("leadership", "Leadership", UsersIcon, "Position"),
  achievement,
  certification,
  skillCategory,
  activity,
  talk,
  message,
];

export const singletonTypes = new Set(["siteSettings", "profile"]);
