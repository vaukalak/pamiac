"use client";

import { SharingRequestDismiss } from "@/components/document/sharing-request-dismiss";
import { Paragraph } from "@/ui/Paragraph";

interface Properties {
  documentId: string;
  requestId: string;
}

export function SharingRequestBlocked(props: Properties) {
  const { documentId, requestId } = props;

  return (
    <div className="sharing-request-blocked">
      <Paragraph>This document is public or password-protected.</Paragraph>
      <Paragraph>Share access is unavailable.</Paragraph>
      <SharingRequestDismiss documentId={documentId} requestId={requestId} />
    </div>
  );
}
