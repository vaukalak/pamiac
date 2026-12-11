import { NoteShareLine } from "@/components/share-preview/note-share-line";
import { ShareCircuit } from "@/components/share-preview/share-circuit";
import { shareFont, sharePalette } from "@/components/share-preview/share-palette";
import { ShareWordmark } from "@/components/share-preview/share-wordmark";
import type { SharePreviewLine } from "@/lib/share-preview";

const CARD_LINE_LIMIT = 4;
const CARD_TEXT_LIMIT = 86;
const CARD_HEADING_LIMIT = 62;

interface Properties {
  description: string;
  lines: SharePreviewLine[];
  title: string;
}

export function NoteShareCard(props: Properties) {
  const { description, lines, title } = props;
  const opening = articleOpening(lines, description).map((line) => ({
    ...line,
    text: fitCardLine(line.text, line.kind === "heading"),
  }));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
        background: sharePalette.ground,
        color: sharePalette.text,
        padding: "40px 68px",
        borderLeft: `6px solid ${sharePalette.lime}`,
        fontFamily: shareFont,
      }}
    >
      <ShareCircuit />
      <ShareWordmark size="label" />
      <div
        style={{
          display: "flex",
          flexShrink: 0,
          marginTop: 16,
          maxHeight: 104,
          overflow: "hidden",
          color: sharePalette.text,
          fontFamily: shareFont,
          fontSize: 48,
          fontWeight: 600,
          lineHeight: 1.08,
          letterSpacing: "-0.04em",
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: "flex",
          flexShrink: 0,
          marginTop: 12,
          maxHeight: 102,
          overflow: "hidden",
          color: sharePalette.soft,
          fontFamily: shareFont,
          fontSize: 26,
          fontWeight: 400,
          lineHeight: 1.3,
          letterSpacing: "-0.02em",
        }}
      >
        {description}
      </div>
      <div
        style={{
          display: "flex",
          flexShrink: 0,
          width: 88,
          height: 6,
          marginTop: 16,
          background: sharePalette.lime,
        }}
      />
      {opening.map((line, index) => (
        <NoteShareLine key={`${line.kind}-${index}`} line={line} />
      ))}
    </div>
  );
}

function articleOpening(lines: SharePreviewLine[], description: string) {
  const continued = lines.filter((line) => !description.includes(line.text));
  const source = continued.length > 0 ? continued : lines;
  return source.slice(0, CARD_LINE_LIMIT);
}

function fitCardLine(text: string, heading: boolean) {
  const flat = text.replace(/\s+/g, " ").trim();
  const limit = heading ? CARD_HEADING_LIMIT : CARD_TEXT_LIMIT;
  if (flat.length <= limit) return flat;
  return `${flat.slice(0, limit - 1).trimEnd()}…`;
}
