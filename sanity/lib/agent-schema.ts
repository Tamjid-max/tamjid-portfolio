import { schemaTypes, singletonTypes } from "../schemas";

// Plain-text description of the content types, sent with each AI Assistant request.
type Field = { name: string; type: string; title?: string; of?: { type: string; fields?: Field[] }[]; fields?: Field[]; options?: { list?: unknown[] } };
type SchemaType = { name: string; title?: string; type: string; fields?: Field[] };

export const CONTENT = (schemaTypes as SchemaType[]).filter((t) => t.type === "document" && t.name !== "message");

const describe = (f: Field): string => {
  const inner = f.of?.map((o) => (o.fields ? `{${o.fields.map(describe).join(", ")}}` : o.type)).join("|");
  const opts = f.options?.list ? ` one of ${JSON.stringify(f.options.list.map((v) => (typeof v === "object" && v ? (v as { value: unknown }).value : v)))}` : "";
  return `${f.name}: ${f.type}${inner ? `<${inner}>` : ""}${f.fields ? `{${f.fields.map(describe).join(", ")}}` : ""}${opts}`;
};
export const SCHEMA = CONTENT.map((t) => `- ${t.name} (${t.title || t.name}${singletonTypes.has(t.name) ? ", single document, id = " + t.name : ""}): ${(t.fields || []).map(describe).join("; ")}`).join("\n");

