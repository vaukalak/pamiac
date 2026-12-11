import type { Metadata } from "next";
import { PublicNote } from "@/components/public-note/public-note";
import { termsNote } from "@/lib/public-notes";
import { getLibrarySession } from "@/lib/session";
import {
  publicNoteShareTarget,
  sharePageMetadata,
  sharePreviewFromPublicNote,
} from "@/lib/share-preview";

export const dynamic = "force-dynamic";

export const metadata: Metadata = sharePageMetadata(
  sharePreviewFromPublicNote(termsNote),
  publicNoteShareTarget("/terms"),
);

export default async function TermsPage() {
  const result = await getLibrarySession();
  const email = result.status === "ok" ? (result.session?.user.email ?? null) : null;

  return (
    <PublicNote
      email={email}
      id={termsNote.id}
      markdown={termsNote.markdown}
      title={termsNote.title}
    />
  );
}
