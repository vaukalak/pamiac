import { publicNoteShareImage } from "@/components/share-preview/public-note-share-image";
import { privacyNote } from "@/lib/public-notes";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  return publicNoteShareImage({ note: privacyNote });
}
