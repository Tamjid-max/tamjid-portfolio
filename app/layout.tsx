import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { sanityFetch } from "@/sanity/lib/fetch";
import { settingsQuery } from "@/sanity/lib/queries";
import { siteUrl } from "@/sanity/env";
import "./globals.css";

const body = Geist({ variable: "--font-body", subsets: ["latin"] });
const code = Geist_Mono({ variable: "--font-code", subsets: ["latin"] });
const display = Newsreader({ variable: "--font-display", subsets: ["latin"], style: ["normal", "italic"] });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await sanityFetch(settingsQuery);
  const title = settings?.title || "Tamjid Tahmid";
  const description =
    settings?.description || "Electrical and Electronic Engineering student and researcher working on AI, AIoT and embedded systems.";
  return {
    metadataBase: new URL(siteUrl),
    title: { default: title, template: `%s — ${title}` },
    description,
    keywords: settings?.keywords ?? undefined,
    authors: [{ name: "Tamjid Tahmid" }],
    openGraph: {
      type: "website",
      siteName: title,
      title,
      description,
      images: settings?.ogImage?.url ? [{ url: `${settings.ogImage.url}?w=1200&h=630&fit=crop` }] : undefined,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf7" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1114" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${code.variable} ${display.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
