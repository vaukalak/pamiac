import Link from "next/link";
import { PageTitle } from "@/ui/PageTitle";
import { Paragraph } from "@/ui/Paragraph";
import { Section } from "@/ui/Section";

interface Properties {
  id: string;
  requests: string | null;
  type: "note" | "diagram";
}

function loginHref(id: string, requests: string | null) {
  if (requests === null) return `/login?next=/d/${id}`;
  const next = `/d/${id}?requests=${encodeURIComponent(requests)}`;
  return `/login?next=${encodeURIComponent(next)}`;
}

export function PrivateSignIn(props: Properties) {
  const { id, requests, type } = props;
  const title = type === "diagram" ? "Login to view private diagram" : "Login to view private note";

  return (
    <Section className="document-gate">
      <PageTitle title={title} />
      <Paragraph>This document is private.</Paragraph>
      <Link className="btn" href={loginHref(id, requests)}>
        Continue with email
      </Link>
    </Section>
  );
}
