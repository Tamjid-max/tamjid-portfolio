import type { SanityClient } from "sanity";

// Change history for edits made by the AI assistant, with undo/redo.
// Each change is stored as a private `history.*` document (ids with a dot are never public)
// holding a full before/after copy of every document it touched.

export type Op =
  | { action: "update"; id: string; set?: Record<string, unknown>; unset?: string[] }
  | { action: "create"; type: string; id?: string; fields: Record<string, unknown> }
  | { action: "delete"; id: string };

type Doc = Record<string, unknown> & { _id: string; _type: string };
export type Entry = { _key: string; id: string; before: Doc | null; after: Doc | null };
export type ChangeLog = {
  _id: string;
  label: string;
  prompt?: string;
  source: "ai";
  status: "applied" | "undone";
  createdAt: string;
  entries: Entry[];
};

const SYSTEM = ["_rev", "_createdAt", "_updatedAt"];
const clean = (d: Doc | null): Doc | null => {
  if (!d) return null;
  const out = { ...d };
  for (const k of SYSTEM) delete out[k];
  return out;
};
// Key-order-independent JSON, so equal documents compare equal.
const stable = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(stable).join(",")}]`
    : v && typeof v === "object"
      ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`).join(",")}}`
      : JSON.stringify(v ?? null);
const rid = () => crypto.randomUUID().replace(/-/g, "").slice(0, 12);

/** Applies AI-proposed operations as one transaction and records them for undo. */
export async function applyOps(client: SanityClient, ops: Op[], label: string, prompt?: string) {
  const ids = ops.map((o) => (o.action === "create" ? (o.id ||= `${o.type}-${rid()}`) : o.id));
  const before: Record<string, Doc | null> = {};
  for (const d of await client.fetch<Doc[]>(`*[_id in $ids]`, { ids })) before[d._id] = d;

  const tx = client.transaction();
  for (const o of ops) {
    if (o.action === "create") tx.createOrReplace({ ...o.fields, _id: o.id!, _type: o.type });
    else if (o.action === "delete") tx.delete(o.id);
    else {
      let p = client.patch(o.id);
      if (o.set && Object.keys(o.set).length) p = p.set(o.set);
      if (o.unset?.length) p = p.unset(o.unset);
      tx.patch(p);
    }
  }
  await tx.commit({ visibility: "sync" });

  const after: Record<string, Doc> = {};
  for (const d of await client.fetch<Doc[]>(`*[_id in $ids]`, { ids })) after[d._id] = d;
  const log: ChangeLog = {
    _id: `history.${rid()}`,
    label,
    prompt,
    source: "ai",
    status: "applied",
    createdAt: new Date().toISOString(),
    entries: [...new Set(ids)].map((id) => ({ _key: rid(), id, before: clean(before[id] || null), after: clean(after[id] || null) })),
  };
  await client.create({ ...log, _type: "changeLog" });
  return log;
}

/** Restores every touched document to its `before` (undo) or `after` (redo) copy. */
export async function revert(client: SanityClient, log: ChangeLog, to: "before" | "after") {
  const tx = client.transaction();
  for (const e of log.entries) {
    const doc = e[to];
    if (doc) tx.createOrReplace(doc as Doc);
    else tx.delete(e.id);
  }
  tx.patch(log._id, (p) => p.set({ status: to === "before" ? "undone" : "applied" }));
  await tx.commit({ visibility: "sync" });
}

/** Documents changed by hand after this AI change; undoing would overwrite those edits. */
export async function laterEdits(client: SanityClient, log: ChangeLog, to: "before" | "after") {
  const expected = log.entries.map((e) => ({ id: e.id, doc: to === "before" ? e.after : e.before }));
  const now: Record<string, Doc> = {};
  for (const d of await client.fetch<Doc[]>(`*[_id in $ids]`, { ids: expected.map((e) => e.id) })) now[d._id] = d;
  return expected
    .filter(({ id, doc }) => stable(clean(now[id] || null)) !== stable(doc))
    .map(({ id, doc }) => String(doc?.title || doc?.role || doc?.name || id));
}
