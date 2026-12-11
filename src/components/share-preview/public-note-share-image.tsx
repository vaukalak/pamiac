import { NoteShareCard } from "@/components/share-preview/note-share-card";
import { shareImageResponse } from "@/components/share-preview/share-image-response";
import type { PublicNoteContent } from "@/lib/public-notes";
import { sharePreviewFromPublicNote } from "@/lib/share-preview";

interface Properties {
  note: PublicNoteContent;
}

export function publicNoteShareImage(props: Properties) {
  const { note } = props;
  const preview = sharePreviewFromPublicNote(note);

  return shareImageResponse(
    <NoteShareCard description={preview.description} lines={preview.lines} title={preview.title} />,
  );
}
