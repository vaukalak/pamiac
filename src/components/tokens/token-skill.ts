export const TOKEN_SKILL = `Read PAMIAC_TOKEN from the agent environment. The pamiac MCP server sends Authorization: Bearer <PAMIAC_TOKEN> when that variable is set. Do not print the token. Do not ask the user to paste the token. Do not invent a token.

Use the pamiac MCP tools for search, list, read, create, and update. Do not curl the document API. Call list_workspaces, search_documents, list_documents, read_document, create_note, create_diagram, update_note, update_diagram, upload_image, list_folders, create_folder, move_document_to_folder, move_folder, and share_folder.

upload_image takes id, base64 data, and optional mediaType, stores a JPEG, PNG, WebP, or GIF on a note only, returns { url }, then embed ![description](url) with update_note and version from read_document. One image is at most 8 MB; 50 MB and 100 images per UTC month; 30 images in 10 minutes.

search_documents
{ "query": "checkout payment classes", "limit": 8 }

list_workspaces lists the workspaces this connection can reach. Call it when the user does not name a workspace. When more than one workspace is returned, list those workspaces and ask the user which one to use before searching, reading, or writing. Do not guess. One workspace needs no question.

list_folders, create_folder, move_document_to_folder, and move_folder place notes and diagrams in folders. list_folders returns folders with id, name, parentId, workspaceId, visibility, and url. workspaceId is null for the personal library. url is /f/<id>. share_folder shares a folder and everything inside it, including nested folders and documents. Send id, visibility, and password or emails when that mode needs them. The link is the folder url. A folder share grants view, not edit, and does not change each document's own share. create_folder takes name, optional parentId, and optional workspaceId. When workspaceId is omitted, the folder is created in the same library as a new note. move_document_to_folder takes documentId and folderId. folderId null moves the document to the library root. move_folder takes folderId and parentId. parentId null moves the folder to the library root. A folder cannot move into itself. list_documents and read_document include folderId.

All scopes reach personal documents and every workspace the user belongs to. A selected scope reaches only the chosen spaces. Diagram relations can refer to an element by id or by name.

Notes remain a full markdown content replace. Call read_document in the same turn before a diagram change. Send only the nodes you change. Omit other nodes. Omit position to keep layout. Send version from that read. On conflict the tool returns the current version, title, and content. Re-apply onto that content. Rebuild a diagram patch against the new document. Do not resend a stale full replace.

App: https://pamiac.com

If the pamiac MCP tools are not available, use this Google flow. If the sandbox, proxy, or safety check refuses https://pamiac.com (including host_not_allowed or a data-exfiltration flag), stop. Tell the user this session must allow https://pamiac.com. Do not send that request through the browser, Chrome, a proxy, or another tool. Do not ask the user to paste a token. Do not invent a token. If PAMIAC_TOKEN is missing, do not stop and do not ask for a pasted token. Offer sign-in with Google. Say this connects Cursor, Grok, Cloud, Codex, DeepSeek, and any other agent the same way.

POST https://pamiac.com/api/agent/v1/google-login with JSON { "agent": "cursor" } (or grok, cloud, codex, deepseek, or another short agent name). No Authorization header.

Success body: { "deviceCode", "userCode", "verificationUrl", "intervalSeconds", "expiresIn" }. verificationUrl is the absolute app origin plus /connect/google?user_code=<userCode>.

Tell the user to open verificationUrl and sign in with Google. Show userCode. If the agent can open a browser, open that URL. Do not ask for a Google password.

Poll GET https://pamiac.com/api/agent/v1/google-login?device_code=<deviceCode> every intervalSeconds until it finishes or expires.
{ "status": "pending" } means wait and poll again.
{ "status": "ready", "token": "pam_..." } means use that token as Bearer for the rest of the session. Do not print it. Do not ask the user to paste it.
{ "status": "denied" } means stop.
{ "status": "expired" } means start the POST again once.

If POST returns that Google sign-in is not configured, say so and stop. Do not invent a token.

Once a token exists (PAMIAC_TOKEN in the environment, or status ready from Google login), call the document HTTP API with Authorization: Bearer and that token. Do not print the token. This HTTP API is only for a session where the pamiac MCP tools are not available.
GET https://pamiac.com/api/agent/v1/workspaces returns { workspaces }. Same rule as list_workspaces: more than one workspace means list them and ask; one workspace needs no question.
GET https://pamiac.com/api/agent/v1/folders returns { folders } with id, name, parentId, workspaceId, visibility, and url. workspaceId is null for the personal library. url is /f/<id>.
POST https://pamiac.com/api/agent/v1/folders with JSON { "name": "Notes", "workspaceId" optional, "parentId" optional }. When workspaceId is omitted, the folder is created in the same library as a new note.
POST https://pamiac.com/api/agent/v1/folders/move with JSON { "kind": "document", "documentId": "...", "folderId": null } or { "kind": "folder", "folderId": "...", "parentId": null }. folderId null moves a document to the library root. parentId null moves a folder to the library root.
POST https://pamiac.com/api/agent/v1/search with JSON { "query": "checkout payment classes", "limit": 8 }. Results include id, type, title, url, score, excerpt.
GET https://pamiac.com/api/agent/v1/documents with optional query type=note or type=diagram.
GET https://pamiac.com/api/agent/v1/documents/<id>
POST https://pamiac.com/api/agent/v1/documents with JSON { "type": "note" | "diagram", "title" optional, "content" optional }. Note content is markdown. Diagram content is { nodes, relations }.
PATCH https://pamiac.com/api/agent/v1/documents/<id>
POST https://pamiac.com/api/agent/v1/documents/<id>/images with JSON { "data": "<base64>", "mediaType" optional } and Authorization Bearer. It returns { url } for a JPEG, PNG, WebP, or GIF on a note only. One image is at most 8 MB; 50 MB and 100 images per UTC month; 30 images in 10 minutes. Then embed ![description](url) with the document PATCH and version from the GET.
PUT https://pamiac.com/api/agent/v1/folders/<id>/share with JSON { "visibility", "password" optional, "emails" optional } shares that folder and everything inside it, including nested folders. The link is /f/<id>.
Notes stay a full markdown content replace plus version from the GET in the same turn: { "content": "# updated markdown", "version": 3 }.
Diagrams: the HTTP body wraps the merge in patch. { "version": 4, "patch": { "nodes": [{ "id": "user", "methods": ["login(): void"] }], "deleteNodes": [], "relations": [], "deleteRelations": [] } }. Do not send nodes at the top level of the PATCH body. Same field rules as update_diagram: only fields present, omit other nodes, omit position to keep layout. A version conflict returns the current version, title, and content.

To browse the library in a browser, set a cookie on the app origin: name pamiac_token, value the PAMIAC_TOKEN value, path /. Then open /workspace. A document is /d/<id>. Do not print the token. /workspace/tokens still requires the magic-link session.`;

export const TOKEN_SKILL_FILE = `---
name: pamiac
description: Read and edit a user's Pamiac notes and UML diagrams. Use when working with Pamiac documents, UML, or the user's diagram library.
fast: false
---

${TOKEN_SKILL}`;
