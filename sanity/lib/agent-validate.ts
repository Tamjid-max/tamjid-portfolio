import type { Op } from "./changes";

export type RawOp = { action: string; id?: string; type?: string; set?: { path: string; value: string }[]; unset?: string[]; fields?: string };

const PATH = /^[A-Za-z_][\w]*(\[(\d+|_key=="[\w-]+")\]|\.[A-Za-z_]\w*)*$/;
const ID = /^[A-Za-z0-9_-]+$/; // no dots: drafts, private and history documents are off-limits

// Turns the model's output into safe operations; anything outside the content types is dropped.
export function validate(raw: RawOp[], existing: Map<string, string>, TYPE_NAMES: Set<string>, singletonTypes: Set<string>): { ops: Op[]; dropped: string[] } {
  const ops: Op[] = [];
  const dropped: string[] = [];
  const parse = (s?: string) => {
    try {
      return s ? JSON.parse(s) : undefined;
    } catch {
      return s; // plain strings are allowed unquoted
    }
  };
  for (const o of raw) {
    const type = o.id ? existing.get(o.id) : o.type;
    if (o.action === "create") {
      const fields = parse(o.fields);
      if (!o.type || !TYPE_NAMES.has(o.type) || singletonTypes.has(o.type) || !fields || typeof fields !== "object") {
        dropped.push(`create ${o.type}`);
        continue;
      }
      delete fields._id;
      delete fields._type;
      ops.push({ action: "create", type: o.type, fields });
    } else if (o.action === "update" || o.action === "delete") {
      if (!o.id || !ID.test(o.id) || !type || !TYPE_NAMES.has(type)) {
        dropped.push(`${o.action} ${o.id}`);
        continue;
      }
      if (o.action === "delete") {
        if (singletonTypes.has(type)) dropped.push(`delete ${o.id}`);
        else ops.push({ action: "delete", id: o.id });
        continue;
      }
      const set = Object.fromEntries((o.set || []).filter((s) => PATH.test(s.path) && !s.path.startsWith("_")).map((s) => [s.path, parse(s.value)]));
      const unset = (o.unset || []).filter((p) => PATH.test(p) && !p.startsWith("_"));
      if (Object.keys(set).length || unset.length) ops.push({ action: "update", id: o.id, set, unset });
    } else dropped.push(o.action);
  }
  return { ops, dropped };
}

