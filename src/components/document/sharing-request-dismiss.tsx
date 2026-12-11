"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { dismissSharingRequest, sharingRequestsKey } from "@/components/document/sharing-requests";
import { Alert } from "@/ui/Alert";
import { Button } from "@/ui/Button";

interface Properties {
  documentId: string;
  requestId: string;
}

export function SharingRequestDismiss(props: Properties) {
  const { documentId, requestId } = props;
  const queryClient = useQueryClient();
  const dismiss = useMutation({
    mutationFn: () => dismissSharingRequest(documentId, requestId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: sharingRequestsKey(documentId) });
    },
  });
  const message = dismiss.error instanceof Error ? dismiss.error.message : "";

  return (
    <div className="sharing-request-action">
      <Button
        className="secondary"
        disabled={dismiss.isPending}
        onClick={() => {
          if (dismiss.isPending) return;
          dismiss.mutate();
        }}
        type="button"
      >
        {dismiss.isPending ? "Dismissing…" : "Dismiss"}
      </Button>
      {message ? <Alert>{message}</Alert> : null}
    </div>
  );
}
