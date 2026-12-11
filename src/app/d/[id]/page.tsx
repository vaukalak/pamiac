import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { DocumentScreen } from "@/components/document-screen";
import { DocumentShell } from "@/components/document/document-shell";
import { NoteRawView } from "@/components/document/note-raw-view";
import { PrivateDocument } from "@/components/document/private-document";
import { LockedDocument } from "@/components/locked-document";
import { SetupScreen } from "@/components/setup-screen";
import { resolveInheritedAccess, type ShareGrant, type Visibility } from "@/lib/access";
import { appSecret } from "@/lib/config";
import { getDocumentBundle, isDocumentWorkspaceMember } from "@/lib/documents";
import { folderGrantChain } from "@/lib/folders";
import { documentSpaceLabel, type NamedWorkspace } from "@/lib/library-spaces";
import { loadSharePreview } from "@/lib/load-share-preview";
import { noteExportMarkdown } from "@/lib/note-file";
import { rewriteStoredR2Images } from "@/lib/stored-image-url";
import { isRawNoteView } from "@/lib/note-raw";
import { unlockCookieName, unlockMatches } from "@/lib/passwords";
import { documentShareTarget, sharePageMetadata } from "@/lib/share-preview";
import { getLibrarySession } from "@/lib/session";
import { listMemberWorkspaces } from "@/lib/workspaces";

export const dynamic = "force-dynamic";

interface Properties {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string | string[]; requests?: string | string[] }>;
}

function requestQuery(value: string | string[] | undefined) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? "";
  return null;
}

export async function generateMetadata(props: Properties): Promise<Metadata> {
  const { params } = props;
  const { id } = await params;
  return sharePageMetadata(await loadSharePreview(id), documentShareTarget(id));
}

export default async function DocumentPage(props: Properties) {
  const { params, searchParams } = props;
  const { id } = await params;
  const query = await searchParams;
  const requests = requestQuery(query.requests);
  if (!process.env.DATABASE_URL) return <SetupScreen />;
  const result = await getLibrarySession();
  if (result.status === "error") return <SetupScreen detail={result.message} />;

  let bundle;
  try {
    bundle = await getDocumentBundle(id);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not reach the database";
    return <SetupScreen detail={message} />;
  }
  if (!bundle) notFound();

  let ancestors;
  try {
    ancestors = await folderGrantChain(bundle.document.folderId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not reach the database";
    return <SetupScreen detail={message} />;
  }

  const user = result.session?.user;
  const jar = await cookies();
  const secret = appSecret();
  const grants: ShareGrant[] = [
    {
      id,
      kind: "document",
      visibility: bundle.document.visibility as Visibility,
      allowedEmails: bundle.emails,
      passwordOk: bundle.document.passwordHash
        ? unlockMatches(
            jar.get(unlockCookieName(id))?.value,
            id,
            bundle.document.passwordHash,
            secret,
          )
        : false,
    },
    ...ancestors.map((grant) => ({
      id: grant.id,
      kind: "folder" as const,
      visibility: grant.visibility,
      allowedEmails: grant.allowedEmails,
      passwordOk: grant.passwordHash
        ? unlockMatches(
            jar.get(unlockCookieName(grant.id))?.value,
            grant.id,
            grant.passwordHash,
            secret,
          )
        : false,
    })),
  ];
  const workspaceMember = user
    ? await isDocumentWorkspaceMember(user.id, bundle.document.workspaceId)
    : false;
  const access = resolveInheritedAccess({
    isOwner: user?.id === bundle.document.ownerId,
    viewerEmail: user?.email ?? null,
    grants,
    workspaceMember,
  });

  let workspaces: NamedWorkspace[] = [];
  if (user) {
    try {
      workspaces = await listMemberWorkspaces(user.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not reach the database";
      return <SetupScreen detail={message} />;
    }
  }

  const documentType = bundle.document.type === "diagram" ? "diagram" : "note";
  const renderedContent =
    documentType === "note"
      ? rewriteStoredR2Images(bundle.document.content)
      : bundle.document.content;
  if (
    isRawNoteView(query.view) &&
    documentType === "note" &&
    (access.level === "view" || access.level === "edit")
  ) {
    return <NoteRawView markdown={noteExportMarkdown(renderedContent)} />;
  }
  const spaceName = user ? documentSpaceLabel(bundle.document.workspaceId, workspaces) : null;
  const body =
    access.level === "none" ? (
      <PrivateDocument id={id} requests={requests} signedIn={Boolean(user)} type={documentType} />
    ) : access.level === "locked" ? (
      <LockedDocument
        id={id}
        reason={access.reason}
        unlockId={access.unlockId}
        unlockKind={access.unlockKind}
      />
    ) : (
      <DocumentScreen
        canEdit={access.level === "edit"}
        content={renderedContent}
        emails={bundle.emails}
        hasPassword={Boolean(bundle.document.passwordHash)}
        id={bundle.document.id}
        isOwner={access.level === "edit" && access.reason === "owner"}
        requests={requests}
        signedIn={Boolean(user)}
        spaceName={spaceName}
        title={bundle.document.title}
        type={documentType}
        version={bundle.document.version}
        visibility={bundle.document.visibility as Visibility}
        workspaceId={bundle.document.workspaceId}
      />
    );

  return (
    <DocumentShell
      documentType={documentType}
      email={user?.email ?? null}
      workspaceId={user ? bundle.document.workspaceId : null}
      workspaces={workspaces}
    >
      {body}
    </DocumentShell>
  );
}
