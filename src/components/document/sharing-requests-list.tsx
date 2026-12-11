"use client";

import { useQuery } from "@tanstack/react-query";
import { SharingRequestRow } from "@/components/document/sharing-request-row";
import { readSharingRequests, sharingRequestsKey } from "@/components/document/sharing-requests";
import type { ShareResult } from "@/components/share/share-result";
import type { Visibility } from "@/lib/access";
import { Alert } from "@/ui/Alert";
import { Status } from "@/ui/Status";

interface Properties {
  documentId: string;
  highlightId: string | null;
  visibility: Visibility;
  onShared: (share: ShareResult) => void;
}

export function SharingRequestsList(props: Properties) {
  const { documentId, highlightId, visibility, onShared } = props;
  const query = useQuery({
    queryKey: sharingRequestsKey(documentId),
    queryFn: () => readSharingRequests(documentId),
  });

  if (query.isPending) return <Status>Loading requests…</Status>;
  if (query.isError) {
    const message =
      query.error instanceof Error ? query.error.message : "Could not load sharing requests";
    return <Alert>{message}</Alert>;
  }

  const requests = [...query.data.requests].sort((left, right) => {
    if (left.id === highlightId) return -1;
    if (right.id === highlightId) return 1;
    return left.createdAt.localeCompare(right.createdAt);
  });
  if (requests.length === 0) return <Status>No one is waiting for access.</Status>;

  return (
    <ul className="sharing-requests">
      {requests.map((request) => (
        <SharingRequestRow
          current={highlightId !== null && request.id === highlightId}
          documentId={documentId}
          email={request.email}
          key={request.id}
          name={request.name}
          requestId={request.id}
          visibility={visibility}
          onShared={onShared}
        />
      ))}
    </ul>
  );
}
