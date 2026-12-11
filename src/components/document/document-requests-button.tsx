"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { SharingRequestsDialog } from "@/components/document/sharing-requests-dialog";
import { readSharingRequests, sharingRequestsKey } from "@/components/document/sharing-requests";
import type { ShareResult } from "@/components/share/share-result";
import type { Visibility } from "@/lib/access";
import { Button } from "@/ui/Button";

interface Properties {
  documentId: string;
  highlightId: string | null;
  visibility: Visibility;
  onShared: (share: ShareResult) => void;
}

export function DocumentRequestsButton(props: Properties) {
  const { documentId, highlightId, visibility, onShared } = props;
  const [open, setOpen] = useState(highlightId !== null);
  const query = useQuery({
    queryKey: sharingRequestsKey(documentId),
    queryFn: () => readSharingRequests(documentId),
  });
  const count = query.data?.requests.length ?? 0;
  const label = count > 0 ? `Requests (${count})` : "Requests";

  return (
    <>
      <Button
        className="secondary small"
        expanded={open}
        onClick={() => setOpen(true)}
        popup="dialog"
        type="button"
      >
        {label}
      </Button>
      {open ? (
        <SharingRequestsDialog
          documentId={documentId}
          highlightId={highlightId}
          visibility={visibility}
          onClose={() => setOpen(false)}
          onShared={onShared}
        />
      ) : null}
    </>
  );
}
