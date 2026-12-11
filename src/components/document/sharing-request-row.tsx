"use client";

import { SharingRequestBlocked } from "@/components/document/sharing-request-blocked";
import { SharingRequestGrant } from "@/components/document/sharing-request-grant";
import { SharingRequestPerson } from "@/components/document/sharing-request-person";
import type { ShareResult } from "@/components/share/share-result";
import type { Visibility } from "@/lib/access";

interface Properties {
  current: boolean;
  documentId: string;
  email: string;
  name: string;
  requestId: string;
  visibility: Visibility;
  onShared: (share: ShareResult) => void;
}

export function SharingRequestRow(props: Properties) {
  const { current, documentId, email, name, requestId, visibility, onShared } = props;
  const blocked = visibility === "public" || visibility === "password";
  const className = current ? "sharing-request is-current" : "sharing-request";

  return (
    <li className={className}>
      <SharingRequestPerson current={current} email={email} name={name} />
      {blocked ? (
        <SharingRequestBlocked documentId={documentId} requestId={requestId} />
      ) : (
        <SharingRequestGrant documentId={documentId} requestId={requestId} onShared={onShared} />
      )}
    </li>
  );
}
