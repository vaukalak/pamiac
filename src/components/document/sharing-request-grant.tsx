"use client";

import { SharingRequestDismiss } from "@/components/document/sharing-request-dismiss";
import { SharingRequestShare } from "@/components/document/sharing-request-share";
import type { ShareResult } from "@/components/share/share-result";

interface Properties {
  documentId: string;
  requestId: string;
  onShared: (share: ShareResult) => void;
}

export function SharingRequestGrant(props: Properties) {
  const { documentId, requestId, onShared } = props;

  return (
    <div className="row-actions">
      <SharingRequestShare documentId={documentId} requestId={requestId} onShared={onShared} />
      <SharingRequestDismiss documentId={documentId} requestId={requestId} />
    </div>
  );
}
