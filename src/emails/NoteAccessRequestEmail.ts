import { createElement } from "react";
import { EmailButton } from "./components/EmailButton.ts";
import { EmailDocumentCard } from "./components/EmailDocumentCard.ts";
import { EmailFallbackLink } from "./components/EmailFallbackLink.ts";
import { EmailFooter } from "./components/EmailFooter.ts";
import { EmailHeader } from "./components/EmailHeader.ts";
import { EmailInfoBox } from "./components/EmailInfoBox.ts";
import { EmailIntro } from "./components/EmailIntro.ts";
import { EmailLayout } from "./components/EmailLayout.ts";

interface Properties {
  requesterName: string;
  requesterEmail?: string;
  noteTitle: string;
  viewUrl: string;
  approveUrl?: string;
}

const MANAGE = "Share access opens this note’s requests, where you can allow this person in.";
const FOOTER = "Pamiac · A shared mind for you and your agents.";

function requesterLabel(name: string, email: string | undefined) {
  const address = email?.trim() ?? "";
  if (!address || name.trim().toLowerCase() === address.toLowerCase()) return name;
  return `${name} (${address})`;
}

function bodyCopy(name: string, email: string | undefined, noteTitle: string) {
  return `${requesterLabel(name, email)} would like to access the note “${noteTitle}” in your workspace.`;
}

export function NoteAccessRequestEmail(props: Properties) {
  const { requesterName, requesterEmail, noteTitle, viewUrl, approveUrl } = props;
  const approve = approveUrl && approveUrl !== viewUrl ? approveUrl : "";

  return createElement(
    EmailLayout,
    { preview: `${requesterName} requested access to a note` },
    createElement(EmailHeader),
    createElement(EmailIntro, {
      eyebrow: "ACCESS REQUEST",
      title: `${requesterName} requested access to a note`,
      body: bodyCopy(requesterName, requesterEmail, noteTitle),
    }),
    createElement(EmailDocumentCard, { title: noteTitle }),
    approve
      ? createElement(EmailButton, { href: approve, label: "Share access" })
      : createElement(EmailButton, { href: viewUrl, label: "View note" }),
    approve
      ? createElement(EmailButton, { href: viewUrl, label: "View note", tone: "secondary" })
      : null,
    createElement(EmailFallbackLink, { href: approve || viewUrl }),
    createElement(EmailInfoBox, { text: MANAGE }),
    createElement(EmailFooter),
  );
}

export function noteAccessRequestText(props: Properties) {
  const { requesterName, requesterEmail, noteTitle, viewUrl, approveUrl } = props;
  const approve = approveUrl && approveUrl !== viewUrl ? approveUrl : "";
  const lines = [
    "ACCESS REQUEST",
    `${requesterName} requested access to a note`,
    bodyCopy(requesterName, requesterEmail, noteTitle),
    noteTitle,
  ];
  if (approve) lines.push(approve);
  lines.push(viewUrl, MANAGE, FOOTER);
  return lines.join("\n\n");
}
