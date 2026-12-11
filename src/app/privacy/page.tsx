import type { Metadata } from "next";
import { PublicNote } from "@/components/public-note/public-note";
import { privacyNote } from "@/lib/public-notes";
import { getLibrarySession } from "@/lib/session";
import {
  publicNoteShareTarget,
  sharePageMetadata,
  sharePreviewFromPublicNote,
} from "@/lib/share-preview";

export const dynamic = "force-dynamic";

export const metadata: Metadata = sharePageMetadata(
  sharePreviewFromPublicNote(privacyNote),
  publicNoteShareTarget("/privacy"),
);

export default async function PrivacyPage() {
  const result = await getLibrarySession();
  const email = result.status === "ok" ? (result.session?.user.email ?? null) : null;

  return (
    <PublicNote
      email={email}
      id={privacyNote.id}
      markdown={privacyNote.markdown}
      title={privacyNote.title}
    />
  );
}
