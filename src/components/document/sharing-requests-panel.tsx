"use client";

import type { RefObject } from "react";
import { SharingRequestsHeading } from "@/components/document/sharing-requests-heading";
import { SharingRequestsList } from "@/components/document/sharing-requests-list";
import type { ShareResult } from "@/components/share/share-result";
import type { Visibility } from "@/lib/access";

interface Properties {
  dialogRef: RefObject<HTMLDivElement | null>;
  documentId: string;
  highlightId: string | null;
  visibility: Visibility;
  onClose: () => void;
  onShared: (share: ShareResult) => void;
}

export function SharingRequestsPanel(props: Properties) {
  const { dialogRef, documentId, highlightId, visibility, onClose, onShared } = props;

  return (
    <div
      aria-labelledby="sharing-requests-title"
      aria-modal="true"
      className="share-dialog share-access-dialog"
      onClick={(event) => event.stopPropagation()}
      ref={dialogRef}
      role="dialog"
      tabIndex={-1}
    >
      <SharingRequestsHeading onClose={onClose} />
      <SharingRequestsList
        documentId={documentId}
        highlightId={highlightId}
        visibility={visibility}
        onShared={onShared}
      />
    </div>
  );
}
