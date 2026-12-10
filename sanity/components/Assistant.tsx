"use client";

import { useRef, useState } from "react";
import { useClient } from "sanity";
import { Badge, Box, Button, Card, Flex, Heading, Spinner, Stack, Text, TextArea } from "@sanity/ui";
import { applyOps, revert, type ChangeLog, type Op } from "../lib/changes";
import { SCHEMA } from "../lib/agent-schema";

type Proposal = { summary: string; operations: Op[]; dropped: string[]; titles: Record<string, string> };
type Msg = { role: "you" | "ai"; text: string; proposal?: Proposal; log?: ChangeLog; state?: "pending" | "applied" | "discarded" | "undone" };

const EXAMPLES = [
  "Add a new project “Line follower robot” (Arduino, IR sensors), category Robotics",
  "Secretary role er start date 2025 kore dau",
  "Change my headline to: Electronics enthusiast building with IoT",
  "Use the image I attached as the logo of AUST Photography Club",
];

const show = (v: unknown) => {
  const s = typeof v === "string" ? v : JSON.stringify(v);
  return s.length > 90 ? `${s.slice(0, 90)}…` : s;
};

function describe(o: Op, titles: Record<string, string>) {
  if (o.action === "create") return `➕ New ${o.type}: “${String(o.fields.title || o.fields.role || o.fields.name || o.fields.degree || "")}”`;
  if (o.action === "delete") return `🗑 Delete “${titles[o.id] || o.id}”`;
  const parts = [
    ...Object.entries(o.set || {}).map(([k, v]) => `${k} → ${show(v)}`),
    ...(o.unset || []).map((k) => `${k} → (cleared)`),
  ];
  return `✏️ “${titles[o.id] || o.id}”: ${parts.join(" · ")}`;
}

export function Assistant() {
  const client = useClient({ apiVersion: "2025-10-01" });
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [assets, setAssets] = useState<{ id: string; name: string }[]>([]);
  const file = useRef<HTMLInputElement>(null);

  const update = (i: number, m: Partial<Msg>) => setMsgs((all) => all.map((x, j) => (j === i ? { ...x, ...m } : x)));

  async function attach(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        const a = await client.assets.upload(f.type.startsWith("image/") ? "image" : "file", f, { filename: f.name });
        setAssets((x) => [...x, { id: a._id, name: f.name }]);
      }
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  }

  async function send() {
    const prompt = input.trim();
    if (!prompt || busy) return;
    const history = msgs.slice(-6).map((m) => `${m.role}: ${m.proposal?.summary || m.text}`);
    setMsgs((m) => [...m, { role: "you", text: assets.length ? `${prompt}\n📎 ${assets.map((a) => a.name).join(", ")}` : prompt }]);
    setInput("");
    setBusy(true);
    try {
      // Proves to the server that this request comes from a signed-in admin with write access.
      const nonce = crypto.randomUUID().replace(/-/g, "");
      await client.create({ _id: `agentauth.${nonce}`, _type: "agentAuth" });
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt, nonce, history, assets: assets.map((a) => a.id), schema: SCHEMA }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setAssets([]);
      setMsgs((m) => [...m, { role: "ai", text: data.summary, proposal: data, state: data.operations.length ? "pending" : undefined }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "ai", text: `⚠️ ${e instanceof Error ? e.message : e}` }]);
    } finally {
      setBusy(false);
    }
  }

  async function apply(i: number) {
    const m = msgs[i];
    const prev = msgs[i - 1];
    if (!m.proposal) return;
    setBusy(true);
    try {
      const log = await applyOps(client, m.proposal.operations, m.proposal.summary, prev?.text);
      update(i, { state: "applied", log });
    } catch (e) {
      setMsgs((all) => [...all, { role: "ai", text: `⚠️ Could not apply: ${e instanceof Error ? e.message : e}` }]);
    } finally {
      setBusy(false);
    }
  }

  async function undo(i: number) {
    const log = msgs[i].log;
    if (!log) return;
    setBusy(true);
    try {
      await revert(client, log, "before");
      update(i, { state: "undone" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box padding={[3, 4, 5]} style={{ maxWidth: 860, margin: "0 auto" }}>
      <Stack gap={4}>
        <Stack gap={3}>
          <Heading size={3}>AI Assistant</Heading>
          <Text muted size={2}>
            Type what you want changed, in English or Bangla. You will see exactly what will change before anything is saved, and every change can be
            undone here or in the History tab.
          </Text>
        </Stack>

        {msgs.length === 0 && (
          <Flex gap={2} wrap="wrap">
            {EXAMPLES.map((e) => (
              <Button key={e} mode="ghost" fontSize={1} text={e} onClick={() => setInput(e)} />
            ))}
          </Flex>
        )}

        <Stack gap={3}>
          {msgs.map((m, i) => (
            <Card key={i} padding={4} radius={3} shadow={1} tone={m.role === "you" ? "primary" : "default"}>
              <Stack gap={3}>
                <Text size={1} weight="semibold" muted>
                  {m.role === "you" ? "You" : "Assistant"}
                </Text>
                <Text size={2} style={{ whiteSpace: "pre-wrap" }}>
                  {m.text}
                </Text>
                {m.proposal && m.proposal.operations.length > 0 && (
                  <Card padding={3} radius={2} tone="transparent" border>
                    <Stack gap={3}>
                      {m.proposal.operations.map((o, k) => (
                        <Text key={k} size={1}>
                          {describe(o, m.proposal!.titles)}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                )}
                {m.proposal?.dropped?.length ? (
                  <Text size={1} muted>
                    Skipped (not allowed): {m.proposal.dropped.join(", ")}
                  </Text>
                ) : null}
                {m.state === "pending" && (
                  <Flex gap={2}>
                    <Button tone="positive" text="Apply changes" disabled={busy} onClick={() => apply(i)} />
                    <Button mode="ghost" text="Discard" disabled={busy} onClick={() => update(i, { state: "discarded" })} />
                  </Flex>
                )}
                {m.state === "applied" && (
                  <Flex gap={2} align="center">
                    <Badge tone="positive">Saved — live on the website in a few seconds</Badge>
                    <Button mode="ghost" tone="critical" text="Undo" disabled={busy} onClick={() => undo(i)} />
                  </Flex>
                )}
                {m.state === "undone" && <Badge tone="caution">Undone (Redo is in the History tab)</Badge>}
                {m.state === "discarded" && <Badge>Discarded — nothing changed</Badge>}
              </Stack>
            </Card>
          ))}
          {busy && (
            <Flex align="center" gap={2}>
              <Spinner muted />
              <Text muted size={1}>
                Working…
              </Text>
            </Flex>
          )}
        </Stack>

        <Card padding={3} radius={3} shadow={1}>
          <Stack gap={3}>
            <TextArea
              rows={3}
              value={input}
              placeholder="e.g. Add my new role: Director of IT & Creative at Hult Prize AUST, from 2027"
              onChange={(e) => setInput(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send();
              }}
            />
            {assets.length > 0 && (
              <Flex gap={2} wrap="wrap">
                {assets.map((a) => (
                  <Badge key={a.id}>📎 {a.name}</Badge>
                ))}
              </Flex>
            )}
            <Flex gap={2} justify="space-between">
              <input ref={file} type="file" accept="image/*,application/pdf" multiple hidden onChange={(e) => attach(e.currentTarget.files)} />
              <Button mode="ghost" text="Attach image / PDF" disabled={busy} onClick={() => file.current?.click()} />
              <Button tone="primary" text="Send (Ctrl+Enter)" disabled={busy || !input.trim()} onClick={send} />
            </Flex>
          </Stack>
        </Card>
      </Stack>
    </Box>
  );
}
