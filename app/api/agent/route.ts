import { NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import { validate, type RawOp } from "@/sanity/lib/agent-validate";

// AI assistant for the admin panel. It only PROPOSES changes; the admin previews and applies them
// in the Studio with their own login, and every applied change can be undone from the History tab.

export const maxDuration = 60;

// Content types the assistant may touch. Keep in sync with sanity/schemas (message/inbox is deliberately excluded).
const TYPE_NAMES = new Set(["profile", "siteSettings", "education", "research", "publication", "project", "experience", "leadership", "achievement", "certification", "skillCategory", "activity", "talk"]);
const SINGLETONS = new Set(["profile", "siteSettings"]);

const RULES = `You edit the content of Tamjid Tahmid's portfolio website (a Sanity CMS dataset).
Return ONLY the operations needed for the user's request, plus a short plain-language summary.
Rules:
- Never invent facts, dates, awards, publications, grades or job titles. If the request lacks a needed fact, make no operation for it and say what is missing in "summary".
- Dates are ISO strings "YYYY-MM-DD" (use the 1st of the month/year when only a year or month is given).
- "update": give the document id and "set" as a list of {path, value}; path uses Sanity patch syntax, e.g. "role", "links[0].url", "highlights". To clear fields use "unset".
- "create": give "type" and "fields" (all fields except _id/_type). Arrays of objects need a unique "_key" string on every item; arrays of strings do not.
- Images: {"_type":"image","alt":"...","asset":{"_type":"reference","_ref":"<asset id>"}}; only use asset ids from the media list or ones the user attached. Files (PDF): {"_type":"file","asset":{"_type":"reference","_ref":"<file asset id>"}}.
- Rich text fields (body, bio, description of type array<block>) are Portable Text blocks: {"_type":"block","_key":"k1","style":"normal","markDefs":[],"children":[{"_type":"span","_key":"s1","text":"...","marks":[]}]}.
- Only "delete" when the user clearly asks to remove something. Never delete profile or siteSettings.
- Keep the user's wording; fix only obvious typos. The user may write in Bangla or Banglish; content stays in English unless they ask otherwise.
- "value" and "fields" must be valid JSON encoded as a string.`;

const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    summary: { type: "STRING" },
    operations: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          action: { type: "STRING", enum: ["update", "create", "delete"] },
          id: { type: "STRING" },
          type: { type: "STRING" },
          set: { type: "ARRAY", items: { type: "OBJECT", properties: { path: { type: "STRING" }, value: { type: "STRING" } }, required: ["path", "value"] } },
          unset: { type: "ARRAY", items: { type: "STRING" } },
          fields: { type: "STRING" },
        },
        required: ["action"],
      },
    },
  },
  required: ["summary", "operations"],
};

async function gemini(key: string, prompt: string) {
  const models = [process.env.GEMINI_MODEL || "gemini-2.5-flash", "gemini-flash-latest"];
  let last = "";
  for (const model of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: RULES }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema: RESPONSE_SCHEMA, temperature: 0.2 },
      }),
    });
    if (res.status === 404) {
      last = `model ${model} not found`;
      continue;
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || `AI request failed (${res.status})`);
    const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";
    return JSON.parse(text) as { summary: string; operations: RawOp[] };
  }
  throw new Error(last);
}

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  const token = process.env.SANITY_API_WRITE_TOKEN;
  if (!key) return NextResponse.json({ error: "The AI key is not set up yet. Add GEMINI_API_KEY in Vercel (see the README)." }, { status: 503 });
  if (!token) return NextResponse.json({ error: "Server is missing SANITY_API_WRITE_TOKEN." }, { status: 503 });

  const body = (await req.json().catch(() => null)) as { prompt?: string; nonce?: string; history?: string[]; assets?: string[]; schema?: string } | null;
  const prompt = body?.prompt?.trim();
  if (!prompt || prompt.length > 4000) return NextResponse.json({ error: "Please type a request (max 4000 characters)." }, { status: 400 });

  // Proof of admin login: the Studio wrote agentauth.<nonce> with the user's own write access moments ago.
  const sanity = client.withConfig({ token, useCdn: false, perspective: "raw" });
  if (!body?.nonce || !/^[a-f0-9]{32}$/.test(body.nonce)) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const proof = await sanity.getDocument(`agentauth.${body.nonce}`);
  if (!proof || Date.now() - Date.parse(proof._createdAt) > 120_000) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  await sanity.delete(proof._id);

  const docs = await sanity.fetch<Record<string, unknown>[]>(
    `*[_type in $types && !(_id in path("*.**"))]{..., "_rev": null, "_createdAt": null}`,
    { types: [...TYPE_NAMES] },
  );
  const media = await sanity.fetch<{ _id: string; originalFilename?: string; alt?: string }[]>(
    `*[_type in ["sanity.imageAsset", "sanity.fileAsset"]] | order(_createdAt desc)[0...300]{_id, originalFilename}`,
  );
  const existing = new Map(docs.map((d) => [String(d._id), String(d._type)]));

  const context = [
    `CONTENT TYPES:\n${String(body.schema || "").slice(0, 30000)}`,
    `MEDIA LIBRARY (asset id — filename):\n${media.map((m) => `${m._id} — ${m.originalFilename || ""}`).join("\n")}`,
    `CURRENT CONTENT (JSON):\n${JSON.stringify(docs, (k, v) => (v === null ? undefined : v))}`,
    body.history?.length ? `EARLIER MESSAGES IN THIS CHAT:\n${body.history.slice(-6).join("\n")}` : "",
    body.assets?.length ? `IMAGES/FILES THE USER JUST ATTACHED (asset ids): ${body.assets.join(", ")}` : "",
    `TODAY: ${new Date().toISOString().slice(0, 10)}`,
    `REQUEST:\n${prompt}`,
  ].join("\n\n");

  try {
    const out = await gemini(key, context);
    const { ops, dropped } = validate(out.operations || [], existing, TYPE_NAMES, SINGLETONS);
    return NextResponse.json({ summary: out.summary, operations: ops, dropped, titles: Object.fromEntries(docs.map((d) => [d._id, d.title || d.role || d.name || d.degree || d._id])) });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "AI request failed." }, { status: 502 });
  }
}
