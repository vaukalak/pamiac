"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { grantSharingRequest, sharingRequestsKey } from "@/components/document/sharing-requests";
import type { ShareResult } from "@/components/share/share-result";
import { Alert } from "@/ui/Alert";
import { Button } from "@/ui/Button";

interface Properties {
  documentId: string;
  requestId: string;
  onShared: (share: ShareResult) => void;
}

export function SharingRequestShare(props: Properties) {
  const { documentId, requestId, onShared } = props;
  const router = useRouter();
  const queryClient = useQueryClient();
  const grant = useMutation({
    mutationFn: () => grantSharingRequest(documentId, requestId),
    onSuccess: (share) => {
      onShared(share);
      router.refresh();
      void queryClient.invalidateQueries({ queryKey: sharingRequestsKey(documentId) });
    },
  });
  const message = grant.error instanceof Error ? grant.error.message : "";

  return (
    <div className="sharing-request-action">
      <Button
        className="library-lime"
        disabled={grant.isPending}
        onClick={() => {
          if (grant.isPending) return;
          grant.mutate();
        }}
        type="button"
      >
        {grant.isPending ? "Sharing…" : "Share access"}
      </Button>
      {message ? <Alert>{message}</Alert> : null}
    </div>
  );
}
