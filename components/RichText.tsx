import { PortableText, type PortableTextComponents, type PortableTextBlock } from "next-sanity";
import Image from "next/image";

type ImageValue = { url?: string; alt?: string; caption?: string; width?: number; height?: number };

const components: PortableTextComponents = {
  types: {
    image: ({ value }: { value: ImageValue }) =>
      value?.url ? (
        <figure className="my-8">
          <Image
            src={value.url}
            alt={value.alt || ""}
            width={value.width || 1200}
            height={value.height || 800}
            sizes="(min-width: 768px) 720px, 100vw"
            className="w-full rounded-md border border-line"
          />
          {value.caption && <figcaption className="mt-2 text-center text-sm text-muted">{value.caption}</figcaption>}
        </figure>
      ) : null,
  },
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href || "#";
      const external = /^https?:/.test(href);
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      );
    },
  },
};

export function RichText({ value }: { value?: unknown[] | null }) {
  if (!value?.length) return null;
  return (
    <div className="prose-academic text-[1.05rem]">
      <PortableText value={value as PortableTextBlock[]} components={components} />
    </div>
  );
}
