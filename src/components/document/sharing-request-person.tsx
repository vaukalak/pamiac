import { Paragraph } from "@/ui/Paragraph";

interface Properties {
  current: boolean;
  email: string;
  name: string;
}

export function SharingRequestPerson(props: Properties) {
  const { current, email, name } = props;
  const label = name.trim() || email;

  return (
    <div className="sharing-request-person">
      <Paragraph className="sharing-request-name">{label}</Paragraph>
      <Paragraph>{email}</Paragraph>
      {current ? <span className="badge">From your email</span> : null}
    </div>
  );
}
