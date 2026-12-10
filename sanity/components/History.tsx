"use client";

import { useCallback, useEffect, useState } from "react";
import { useClient } from "sanity";
import { Badge, Box, Button, Card, Flex, Heading, Spinner, Stack, Text } from "@sanity/ui";
import { laterEdits, revert, type ChangeLog } from "../lib/changes";

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const name = (d: Record<string, unknown> | null, id: string) => String(d?.title || d?.role || d?.name || d?.degree || id);

export function History() {
  const client = useClient({ apiVersion: "2025-10-01" });
  const [logs, setLogs] = useState<ChangeLog[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(
    () => client.fetch<ChangeLog[]>(`*[_type == "changeLog"] | order(createdAt desc)[0...100]`).then(setLogs),
    [client],
  );
  useEffect(() => {
    load();
  }, [load]);

  async function act(log: ChangeLog, to: "before" | "after") {
    const changed = await laterEdits(client, log, to);
    if (changed.length && !confirm(`These were edited again after this change and will be overwritten:\n\n• ${changed.join("\n• ")}\n\nContinue?`)) return;
    setBusy(log._id);
    try {
      await revert(client, log, to);
      await load();
    } finally {
      setBusy(null);
    }
  }

  return (
    <Box padding={[3, 4, 5]} style={{ maxWidth: 860, margin: "0 auto" }}>
      <Stack gap={4}>
        <Stack gap={3}>
          <Heading size={3}>History — Undo / Redo</Heading>
          <Text muted size={2}>
            Every change made with the AI Assistant is listed here. Undo puts things back exactly as they were; Redo applies the change again.
          </Text>
          <Text muted size={1}>
            Changes you make by hand: open the item, click the clock icon (History) at the top right, pick an earlier version and press Restore.
          </Text>
        </Stack>

        {!logs && <Spinner muted />}
        {logs?.length === 0 && (
          <Card padding={4} radius={3} border>
            <Text muted>No AI changes yet.</Text>
          </Card>
        )}
        {logs?.map((log) => (
          <Card key={log._id} padding={4} radius={3} shadow={1} tone={log.status === "undone" ? "caution" : "default"}>
            <Stack gap={3}>
              <Flex justify="space-between" align="center" gap={3}>
                <Text size={1} muted>
                  {when(log.createdAt)}
                </Text>
                <Badge tone={log.status === "applied" ? "positive" : "caution"}>{log.status === "applied" ? "Applied" : "Undone"}</Badge>
              </Flex>
              <Text size={2} weight="semibold">
                {log.label}
              </Text>
              {log.prompt && (
                <Text size={1} muted style={{ whiteSpace: "pre-wrap" }}>
                  “{log.prompt}”
                </Text>
              )}
              <Text size={1} muted>
                Changed: {log.entries.map((e) => (e.before && !e.after ? `${name(e.before, e.id)} (deleted)` : !e.before ? `${name(e.after, e.id)} (new)` : name(e.after, e.id))).join(", ")}
              </Text>
              <Flex gap={2}>
                {log.status === "applied" ? (
                  <Button tone="critical" mode="ghost" text="Undo" disabled={!!busy} loading={busy === log._id} onClick={() => act(log, "before")} />
                ) : (
                  <Button tone="positive" mode="ghost" text="Redo" disabled={!!busy} loading={busy === log._id} onClick={() => act(log, "after")} />
                )}
              </Flex>
            </Stack>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
