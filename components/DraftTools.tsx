import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";

/** Shown only while previewing drafts from the admin's Preview tool. */
export async function DraftTools() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return (
    <>
      <VisualEditing />
      <form action="/api/draft-mode/disable" method="post" className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2">
        <button className="rounded-full bg-ink px-4 py-2 text-sm text-bg shadow-lg">Previewing drafts — exit preview</button>
      </form>
    </>
  );
}
