import type { ShareResult } from "@/components/share/share-result";

export interface SharingRequest {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export function sharingRequestsKey(documentId: string) {
  return ["documents", documentId, "permission-requests"] as const;
}

export async function readSharingRequests(documentId: string) {
  const response = await fetch(
    `/api/documents/${encodeURIComponent(documentId)}/permission-requests`,
  );
  const body = (await response.json().catch(() => null)) as {
    requests?: SharingRequest[];
    error?: string;
  } | null;
  if (!response.ok || !body || !Array.isArray(body.requests)) {
    throw new Error(body?.error ?? "Could not load sharing requests");
  }
  return { requests: body.requests };
}

export async function grantSharingRequest(documentId: string, requestId: string) {
  const response = await fetch(
    `/api/documents/${encodeURIComponent(documentId)}/permission-requests/${encodeURIComponent(requestId)}`,
    { method: "POST" },
  );
  const body = (await response.json().catch(() => null)) as
    (ShareResult & { error?: string }) | null;
  if (!response.ok || !body?.visibility || !Array.isArray(body.emails)) {
    throw new Error(body?.error ?? "Could not share access");
  }
  return {
    emails: body.emails,
    hasPassword: Boolean(body.hasPassword),
    visibility: body.visibility,
    workspaceId: body.workspaceId ?? null,
  };
}

export async function dismissSharingRequest(documentId: string, requestId: string) {
  const response = await fetch(
    `/api/documents/${encodeURIComponent(documentId)}/permission-requests/${encodeURIComponent(requestId)}`,
    { method: "DELETE" },
  );
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) throw new Error(body?.error ?? "Could not dismiss the request");
}
