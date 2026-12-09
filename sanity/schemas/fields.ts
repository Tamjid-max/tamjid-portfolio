import { defineArrayMember, defineField, type Rule } from "sanity";

// Shared field builders so every content type behaves the same in the dashboard.

export const orderField = defineField({
  name: "order",
  title: "Display order",
  type: "number",
  description: "Lower numbers appear first. Leave empty to sort by date.",
  validation: (r) => r.integer().min(0),
});

export const featuredField = defineField({
  name: "featured",
  title: "Feature on home page",
  type: "boolean",
  initialValue: false,
});

export const imageField = (name = "image", title = "Image", required = false) =>
  defineField({
    name,
    title,
    type: "image",
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        title: "Alternative text",
        type: "string",
        description: "Describe the image for screen readers and search engines.",
        validation: (r) =>
          r.custom((alt, ctx) => {
            const parent = ctx.parent as { asset?: unknown } | undefined;
            return parent?.asset && !alt ? "Alt text is required when an image is set" : true;
          }),
      }),
    ],
    validation: required ? (r) => r.required() : undefined,
  });

export const fileField = (name: string, title: string, accept = ".pdf") =>
  defineField({ name, title, type: "file", options: { accept } });

export const urlField = (name = "url", title = "Link") =>
  defineField({
    name,
    title,
    type: "url",
    validation: (r) => r.uri({ scheme: ["http", "https", "mailto"] }),
  });

export const linksField = defineField({
  name: "links",
  title: "Links",
  type: "array",
  of: [
    defineArrayMember({
      type: "object",
      name: "link",
      fields: [
        defineField({ name: "label", type: "string", validation: (r) => r.required() }),
        defineField({
          name: "url",
          type: "url",
          validation: (r) => r.required().uri({ scheme: ["http", "https"] }),
        }),
      ],
    }),
  ],
});

export const tagsField = (name = "technologies", title = "Technologies / tags") =>
  defineField({
    name,
    title,
    type: "array",
    of: [{ type: "string" }],
    options: { layout: "tags" },
  });

export const slugField = (source = "title") =>
  defineField({
    name: "slug",
    title: "URL slug",
    type: "slug",
    description: 'Click "Generate" to create the page address from the title.',
    options: { source, maxLength: 96 },
    validation: (r) => r.required(),
  });

export const dateRangeFields = (requireStart = true) => [
  defineField({
    name: "startDate",
    title: "Start date",
    type: "date",
    validation: requireStart ? (r) => r.required() : undefined,
  }),
  defineField({
    name: "endDate",
    title: "End date",
    type: "date",
    description: "Leave empty if ongoing.",
    // endDate must not be before startDate
    validation: (r) =>
      r.custom((end, ctx) => {
        const start = (ctx.parent as { startDate?: string } | undefined)?.startDate;
        return end && start && end < start ? "End date must be after the start date" : true;
      }),
  }),
];

export const richText = (name = "body", title = "Details") =>
  defineField({
    name,
    title,
    type: "array",
    of: [
      defineArrayMember({
        type: "block",
        styles: [
          { title: "Normal", value: "normal" },
          { title: "Heading", value: "h3" },
          { title: "Subheading", value: "h4" },
          { title: "Quote", value: "blockquote" },
        ],
        marks: {
          annotations: [
            {
              name: "link",
              type: "object",
              title: "Link",
              fields: [
                {
                  name: "href",
                  type: "url",
                  validation: (r: Rule) => r.uri({ scheme: ["http", "https", "mailto"] }),
                },
              ],
            },
          ],
        },
      }),
      defineArrayMember({
        type: "image",
        options: { hotspot: true },
        fields: [
          { name: "alt", type: "string", title: "Alternative text" },
          { name: "caption", type: "string", title: "Caption" },
        ],
      }),
    ],
  });
