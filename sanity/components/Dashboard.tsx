"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useClient } from "sanity";
import { IntentLink } from "sanity/router";

const TYPES: [string, string][] = [
  ["research", "Research"],
  ["publication", "Publications"],
  ["project", "Projects"],
  ["experience", "Experience"],
  ["leadership", "Leadership"],
  ["achievement", "Achievements"],
  ["certification", "Certifications"],
  ["education", "Education"],
  ["skillCategory", "Skill groups"],
  ["activity", "Activities"],
  ["talk", "Talks & workshops"],
];
const START = [
  { icon: "✨", title: "AI Assistant", text: "Type what to change (English or Bangla). Preview, then apply.", href: "/admin/assistant" },
  { icon: "📝", title: "Edit content", text: "Every section of the website, grouped like the site.", href: "/admin/structure" },
  { icon: "🖼️", title: "Media library", text: "All photos, logos and PDFs. Upload, search, replace or delete.", href: "/admin/media" },
  { icon: "↩️", title: "Undo / Redo", text: "Take back any AI change, or apply it again.", href: "/admin/history" },
  { icon: "🌐", title: "Open website", text: "See the live site in a new tab.", href: "/", external: true },
];
const LABEL: Record<string, string> = { ...Object.fromEntries(TYPES), profile: "Profile", siteSettings: "Settings" };

type Stats = {
  counts: Record<string, { published: number; drafts: number }>;
  messages: number;
  recent: { _id: string; _type: string; _updatedAt: string; label?: string }[];
};

const QUERY = `{
  ${TYPES.map(
    ([t]) =>
      `"${t}": { "published": count(*[_type == "${t}" && !(_id in path("drafts.**"))]), "drafts": count(*[_type == "${t}" && _id in path("drafts.**")]) }`,
  ).join(",\n")}
}`;

// Uses the Studio's own theme variables so it matches light/dark mode.
const fg = "var(--card-fg-color)";
const muted = "var(--card-muted-fg-color)";
const border = "1px solid var(--card-border-color)";
const card: CSSProperties = { border, borderRadius: 8, padding: 18, background: "var(--card-bg-color)" };
const badge: CSSProperties = { fontSize: 11, padding: "2px 8px", borderRadius: 99, background: "#fbe7b5", color: "#6b4a00", marginLeft: 6 };
const link: CSSProperties = { color: "var(--card-link-color, #2276fc)", textDecoration: "none" };

export function Dashboard() {
  const client = useClient({ apiVersion: "2025-10-01" });
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const raw = { perspective: "raw" as const };
    Promise.all([
      client.fetch(QUERY, {}, raw),
      client.fetch(`count(*[_type == "message"])`, {}, raw),
      client.fetch(
        `*[_type in $types] | order(_updatedAt desc)[0...8]{_id, _type, _updatedAt, "label": coalesce(title, name, role, degree)}`,
        { types: [...TYPES.map(([t]) => t), "profile", "siteSettings"] },
        raw,
      ),
    ])
      .then(([counts, messages, recent]) => setStats({ counts, messages, recent }))
      .catch((e: Error) => setError(e.message));
  }, [client]);

  const sum = (k: "published" | "drafts") => (stats ? Object.values(stats.counts).reduce((s, c) => s + c[k], 0) : "…");

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px 64px", color: fg, fontFamily: "inherit", overflowY: "auto", height: "100%", boxSizing: "border-box" }}>
      <h1 style={{ fontSize: 28, margin: 0 }}>Portfolio dashboard</h1>
      <p style={{ color: muted, maxWidth: 720, lineHeight: 1.6 }}>
        Everything on your website is managed here. Open <b>Content</b>, edit an item and press <b>Publish</b> — the public website updates within
        seconds. Changes you have not published are saved automatically as private drafts.
      </p>

      <h2 style={{ fontSize: 18, marginTop: 28 }}>Start here</h2>
      <Grid min={190}>
        {START.map((s) => (
          <a key={s.href} href={s.href} target={s.external ? "_blank" : undefined} rel="noreferrer" style={{ ...card, display: "block", color: fg, textDecoration: "none" }}>
            <div style={{ fontSize: 24 }}>{s.icon}</div>
            <div style={{ fontWeight: 700, marginTop: 8 }}>{s.title}</div>
            <div style={{ color: muted, fontSize: 13, marginTop: 4, lineHeight: 1.5 }}>{s.text}</div>
          </a>
        ))}
      </Grid>

      {error && <p style={{ ...card, borderColor: "#e5484d", color: "#e5484d" }}>Could not load statistics: {error}</p>}

      <Grid min={220}>
        <Stat label="Published items" value={sum("published")} />
        <Stat label="Unpublished drafts" value={sum("drafts")} />
        <Stat label="Contact messages" value={stats ? stats.messages : "…"} />
      </Grid>

      <h2 style={{ fontSize: 18, marginTop: 36 }}>Content</h2>
      <Grid min={200}>
        {TYPES.map(([type, label]) => {
          const c = stats?.counts[type];
          return (
            <div key={type} style={card}>
              <div style={{ fontWeight: 600 }}>
                {label}
                {c && c.drafts > 0 && <span style={badge}>{c.drafts} draft{c.drafts > 1 ? "s" : ""}</span>}
              </div>
              <div style={{ fontSize: 30, fontWeight: 700, margin: "8px 0" }}>{c ? c.published : "…"}</div>
              <IntentLink intent="create" params={{ type }} style={link}>
                + Add new
              </IntentLink>
            </div>
          );
        })}
      </Grid>

      <h2 style={{ fontSize: 18, marginTop: 36 }}>Recently edited</h2>
      <div style={{ ...card, padding: 0 }}>
        {stats?.recent.length === 0 && <p style={{ padding: 18, color: muted, margin: 0 }}>Nothing yet.</p>}
        {stats?.recent.map((d) => (
          <div key={d._id} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "12px 18px", borderBottom: border, flexWrap: "wrap" }}>
            <span>
              <IntentLink intent="edit" params={{ id: d._id.replace(/^drafts\./, ""), type: d._type }} style={link}>
                {d.label || "Untitled"}
              </IntentLink>
              {d._id.startsWith("drafts.") && <span style={badge}>draft</span>}
            </span>
            <span style={{ color: muted, fontSize: 13 }}>
              {LABEL[d._type] || d._type} · {new Date(d._updatedAt).toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      <div style={{ ...card, marginTop: 36, lineHeight: 1.8 }}>
        <b>Quick help</b>
        <ul style={{ margin: "8px 0 0", paddingLeft: 20 }}>
          <li>
            <b>Edit by hand:</b> Content → pick a section → edit → <b>Publish</b>. The website updates within seconds.
          </li>
          <li>
            <b>Change a photo or logo:</b> open the item, hover the image and choose <b>Replace</b> (pick from Media or upload). Old files stay in the
            Media library until you delete them there.
          </li>
          <li>
            <b>Made a mistake by hand?</b> Open the item → clock icon (top right) → pick an earlier version → <b>Restore</b>. AI changes: use{" "}
            <b>Undo / Redo</b>.
          </li>
          <li>
            <b>Order on the website:</b> lower “Display order” numbers come first. Your CV and photos live in <b>About me</b>.
          </li>
          <li>
            <b>Preview</b> shows the website with unpublished drafts. Contact-form messages arrive in <b>Inbox</b>.
          </li>
        </ul>
      </div>
    </div>
  );
}

function Grid({ min, children }: { min: number; children: ReactNode }) {
  return <div style={{ display: "grid", gap: 12, gridTemplateColumns: `repeat(auto-fill, minmax(${min}px, 1fr))` }}>{children}</div>;
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div style={card}>
      <div style={{ color: muted, fontSize: 13 }}>{label}</div>
      <div style={{ fontSize: 34, fontWeight: 700, marginTop: 6 }}>{value}</div>
    </div>
  );
}
