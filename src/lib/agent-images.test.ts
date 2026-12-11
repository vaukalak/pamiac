import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("upload_image stores a note image inside the connection scope", () => {
  const server = readFileSync(new URL("./mcp-server.ts", import.meta.url), "utf8");
  const store = readFileSync(new URL("./note-image.ts", import.meta.url), "utf8");
  const route = readFileSync(
    new URL("../app/api/agent/v1/documents/[id]/images/route.ts", import.meta.url),
    "utf8",
  );
  const browser = readFileSync(
    new URL("../app/api/documents/[id]/images/route.ts", import.meta.url),
    "utf8",
  );
  const tool = server.slice(server.indexOf('"upload_image"'), server.indexOf('"create_folder"'));

  assert.equal(server.includes('"upload_image"'), true);
  assert.match(tool, /annotations: createAnnotations/);
  assert.match(tool, /decodeImageBase64\(data\)/);
  assert.match(tool, /mediaType \?\? ""/);
  assert.match(
    tool,
    /uploadAgentNoteImage\(\s*userId,\s*id,\s*\{ bytes: decodeImageBase64\(data\), type: mediaType \?\? "" \},\s*scope,\s*\)/,
  );
  assert.match(store, /getAgentDocument\(userId, documentId, scope\)/);
  assert.match(store, /if \(!document\) throw new HttpError\(404, "Document not found"\)/);
  assert.match(store, /document\.type !== "note"/);
  assert.match(store, /Images belong on notes\./);
  assert.match(store, /requireLibraryUser/);
  assert.match(store, /getEditableDocument/);
  assert.match(route, /export function OPTIONS/);
  assert.match(route, /corsHeaders\(\)/);
  assert.match(route, /requireAgentUser\(request\)/);
  assert.match(route, /uploadAgentNoteImage\(/);
  assert.match(route, /agent\.scope/);
  assert.match(route, /decodeImageBase64\(input\.data\)/);
  assert.match(route, /input\.mediaType \?\? ""/);
  assert.match(route, /agentJson\(\{ url: uploaded\.url \}\)/);
  assert.match(route, /errorResponse\(error, true\)/);
  assert.doesNotMatch(route, /requireLibraryUser|getEditableDocument|uploadNoteImage/);
  assert.match(browser, /uploadNoteImage/);
  assert.doesNotMatch(browser, /requireAgentUser|uploadAgentNoteImage|AgentScope/);
  assert.doesNotMatch(tool, /updateDocumentContent/);
  assert.match(tool, /!\[description\]\(url\)/);
  assert.match(tool, /version from read_document/);
  assert.match(tool, /One image is at most 8 MB/);
  assert.match(tool, /50 MB and 100 images per UTC month/);
  assert.match(tool, /30 images in 10 minutes/);
  assert.match(route, /mcpImageBodyTooLarge\(request\.headers\.get\("content-length"\)\)/);
  assert.match(route, /new HttpError\(413, IMAGE_TOO_LARGE_ERROR\)/);
  assert.ok(route.indexOf("mcpImageBodyTooLarge") < route.indexOf("readJson"));
  assert.match(route, /z\.string\(\)\.max\(MAX_IMAGE_DATA_LENGTH, IMAGE_TOO_LARGE_ERROR\)/);
  assert.match(route, /mediaType: z\.string\(\)\.max\(200\)/);
  assert.match(browser, /new HttpError\(413, IMAGE_TOO_LARGE_ERROR\)/);
  assert.doesNotMatch(browser, /IMAGE_CAP_ERROR/);
  const mcp = readFileSync(new URL("../app/api/mcp/route.ts", import.meta.url), "utf8");
  const post = mcp.slice(mcp.indexOf("export async function POST"));
  assert.ok(post.indexOf("mcpImageBodyTooLarge") < post.indexOf("mcpHandler.fetch"));
  assert.match(post, /status: 413/);
  assert.match(post, /IMAGE_TOO_LARGE_ERROR/);
  assert.match(server, /data: z\.string\(\)\.max\(MAX_IMAGE_DATA_LENGTH\)/);
  assert.match(server, /mediaType: z\.string\(\)\.max\(200\)/);
  assert.doesNotMatch(
    store.slice(
      store.indexOf("export async function uploadNoteImage"),
      store.indexOf("export async function uploadAgentNoteImage"),
    ),
    /document\.type !== "note"/,
  );
  assert.match(store, /return storeNoteImage\(user\.id, document\.id, file\)/);
  assert.match(store, /return storeNoteImage\(userId, document\.id, file\)/);
});

test("skills tell the agent to upload an image and then update the note", () => {
  const published = readFileSync(new URL("../../agent/SKILL.md", import.meta.url), "utf8");
  const cursorSkill = readFileSync(
    new URL("../../.cursor/skills/pamiac/SKILL.md", import.meta.url),
    "utf8",
  );
  const chatgpt = readFileSync(new URL("../../skills/pamiac/SKILL.md", import.meta.url), "utf8");
  const token = readFileSync(
    new URL("../components/tokens/token-skill.ts", import.meta.url),
    "utf8",
  );
  const instructions = readFileSync(new URL("./mcp-instructions.ts", import.meta.url), "utf8");

  assert.equal(cursorSkill, published);
  for (const skill of [published, chatgpt, token]) {
    assert.equal(skill.includes("upload_image"), true);
    assert.match(skill, /JPEG, PNG, WebP, or GIF/);
    assert.match(skill, /!\[description\]\(url\)/);
    assert.match(skill, /update_note/);
  }
  assert.match(published, /POST https:\/\/pamiac\.com\/api\/agent\/v1\/documents\/<id>\/images/);
  assert.match(published, /"data": "<base64>"/);
  assert.match(token, /POST https:\/\/pamiac\.com\/api\/agent\/v1\/documents\/<id>\/images/);
  assert.match(token, /"data": "<base64>"/);
  assert.equal(chatgpt.includes("/api/agent"), false);
  assert.match(instructions, /upload_image stores a JPEG, PNG, WebP, or GIF and returns url/);
  assert.match(instructions, /8 MB/);
  assert.match(instructions, /50 MB and 100 images per UTC month/);
  assert.match(instructions, /30 images in 10 minutes/);
  for (const skill of [published, chatgpt, token]) {
    assert.match(skill, /8 MB/);
    assert.match(skill, /50 MB/);
    assert.match(skill, /100 images per UTC month/);
    assert.match(skill, /30 images in 10 minutes/);
  }
});
