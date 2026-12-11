import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

function read(path: string) {
  return readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
}

function slice(source: string, start: string, end: string) {
  const from = source.indexOf(start);
  assert.ok(from >= 0, start);
  const to = end ? source.indexOf(end, from + start.length) : source.length;
  assert.ok(to > from, end || "end of file");
  return source.slice(from, to);
}

describe("owner sharing requests", () => {
  it("lists requests for the owner and leaves document content out", () => {
    const source = read("src/lib/permission-request.ts");
    const list = slice(
      source,
      "export async function listDocumentPermissionRequests",
      "export async function grantDocumentPermissionRequest",
    );
    const route = read("src/app/api/documents/[id]/permission-requests/route.ts");

    assert.match(source, /eq\(documents\.ownerId, ownerId\)/);
    assert.match(source, /HttpError\(404, "Document not found"\)/);
    assert.match(list, /ownedShareDocument\(ownerId, documentId\)/);
    assert.match(list, /name: user\.name/);
    assert.match(list, /email: user\.email/);
    assert.doesNotMatch(list, /documents\.content/);
    assert.doesNotMatch(list, /passwordHash/);
    assert.match(route, /requireLibraryUser\(\)/);
    assert.match(route, /listDocumentPermissionRequests\(user\.id, id\)/);
    assert.match(route, /export async function GET/);
    assert.doesNotMatch(route, /export async function POST/);
    assert.doesNotMatch(route, /export async function DELETE/);
    assert.doesNotMatch(route, /updateShare/);
    assert.doesNotMatch(route, /document\.content/);
  });

  it("grants by appending the email, switching private and workspace to emails, and deleting only after updateShare", () => {
    const source = read("src/lib/permission-request.ts");
    const grant = slice(
      source,
      "export async function grantDocumentPermissionRequest",
      "export async function dismissDocumentPermissionRequest",
    );
    const route = read("src/app/api/documents/[id]/permission-requests/[requestId]/route.ts");
    const updateAt = grant.indexOf("await updateShare(");
    const deleteAt = grant.indexOf("delete(documentPermissionRequests)");
    const call = grant.slice(updateAt, grant.indexOf(");", updateAt));

    assert.ok(updateAt > 0);
    assert.ok(deleteAt > updateAt);
    assert.match(grant.slice(0, updateAt), /visibility === "public"/);
    assert.match(grant.slice(0, updateAt), /visibility === "password"/);
    assert.match(grant.slice(0, updateAt), /Share access is unavailable/);
    assert.match(call, /visibility: "emails"/);
    assert.match(call, /emails/);
    assert.doesNotMatch(call, /workspaceId/);
    assert.match(grant, /shares\.map\(\(share\) => share\.email\)/);
    assert.match(grant, /request\.email/);
    assert.doesNotMatch(grant, /documents\.content/);
    assert.doesNotMatch(grant, /sendNoteShared/);
    assert.doesNotMatch(grant, /sendDocumentPermissionRequest/);
    assert.match(route, /grantDocumentPermissionRequest\(user\.id, id, requestId\)/);
    assert.match(route, /export async function POST/);
    assert.doesNotMatch(route, /export async function GET/);
    assert.doesNotMatch(route, /document\.content/);
  });

  it("dismisses only that request and sends no email", () => {
    const source = read("src/lib/permission-request.ts");
    const dismiss = slice(source, "export async function dismissDocumentPermissionRequest", "");
    const route = read("src/app/api/documents/[id]/permission-requests/[requestId]/route.ts");

    assert.match(dismiss, /ownedShareDocument\(ownerId, documentId\)/);
    assert.match(dismiss, /eq\(documentPermissionRequests\.id, requestId\)/);
    assert.match(dismiss, /eq\(documentPermissionRequests\.documentId, documentId\)/);
    assert.doesNotMatch(dismiss, /updateShare/);
    assert.doesNotMatch(dismiss, /sendNoteShared/);
    assert.doesNotMatch(dismiss, /sendDocumentPermissionRequest/);
    assert.doesNotMatch(dismiss, /documents\.content/);
    assert.match(route, /export async function DELETE/);
    assert.match(route, /dismissDocumentPermissionRequest\(user\.id, id, requestId\)/);
  });

  it("opens the owner dialog from the requests query and keeps the editor mounted", () => {
    const page = read("src/app/d/[id]/page.tsx");
    const screen = read("src/components/document-screen.tsx");
    const list = read("src/components/document/sharing-requests-list.tsx");
    const row = read("src/components/document/sharing-request-row.tsx");
    const person = read("src/components/document/sharing-request-person.tsx");
    const blocked = read("src/components/document/sharing-request-blocked.tsx");
    const share = read("src/components/document/sharing-request-share.tsx");
    const dismiss = read("src/components/document/sharing-request-dismiss.tsx");
    const dialog = read("src/components/document/sharing-requests-dialog.tsx");
    const button = read("src/components/document/document-requests-button.tsx");
    const client = read("src/components/document/sharing-requests.ts");
    const email = read("src/emails/NoteAccessRequestEmail.ts");

    assert.match(page, /requests\?: string \| string\[\]/);
    assert.doesNotMatch(page, /key=\{bundle\.document\.visibility\}/);
    assert.doesNotMatch(page, /grantDocumentPermissionRequest/);
    assert.doesNotMatch(page, /permission-requests/);
    assert.match(screen, /requestId=\{isOwner \? requests : null\}/);
    assert.doesNotMatch(screen, /useQuery/);
    assert.match(list, /useQuery/);
    assert.match(list, /No one is waiting for access\./);
    assert.match(list, /left\.id === highlightId/);
    assert.match(list, /current=\{highlightId !== null && request\.id === highlightId\}/);
    assert.match(row, /is-current/);
    assert.match(row, /visibility === "public"/);
    assert.match(row, /visibility === "password"/);
    assert.match(person, /\{email\}/);
    assert.match(person, /From your email/);
    assert.match(blocked, /This document is public or password-protected\./);
    assert.match(blocked, /Share access is unavailable\./);
    assert.match(blocked, /SharingRequestDismiss/);
    assert.doesNotMatch(blocked, /SharingRequestShare/);
    assert.match(share, /useMutation/);
    assert.match(share, /grantSharingRequest/);
    assert.match(share, /router\.refresh\(\)/);
    assert.match(share, /onShared\(share\)/);
    assert.doesNotMatch(share, /useState/);
    assert.equal(/<button/.test(share), false);
    assert.match(dismiss, /dismissSharingRequest/);
    assert.doesNotMatch(dismiss, /grantSharingRequest/);
    assert.match(client, /method: "POST"/);
    assert.match(client, /method: "DELETE"/);
    assert.doesNotMatch(dialog, /grantSharingRequest|method: "POST"|method: "DELETE"/);
    assert.doesNotMatch(button, /grantSharingRequest|method: "POST"/);
    assert.match(button, /useState\(highlightId !== null\)/);
    assert.match(email, /label: "Share access"/);
    assert.match(email, /label: "View note"/);
    assert.match(
      email,
      /Share access opens this note’s requests, where you can allow this person in\./,
    );
    assert.doesNotMatch(email, /workspace settings/);
    assert.doesNotMatch(email, /Approve request/);
  });
});
