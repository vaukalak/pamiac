import { HttpError } from "./http.ts";
import { IMAGE_TOO_LARGE_ERROR, MAX_IMAGE_BASE64_LENGTH } from "./image-upload.ts";

const IMAGE_BASE64_ERROR = "Image data is not valid base64.";

function isBase64Char(code: number) {
  const digit = code >= 48 && code <= 57;
  const upper = code >= 65 && code <= 90;
  const lower = code >= 97 && code <= 122;
  return digit || upper || lower || code === 43 || code === 47;
}

function paddingLength(compact: string) {
  if (compact.endsWith("==")) return 2;
  if (compact.endsWith("=")) return 1;
  return 0;
}

function isCompactBase64(compact: string) {
  if (compact.length === 0 || compact.length % 4 !== 0) return false;
  const padding = paddingLength(compact);
  for (let index = 0; index < compact.length - padding; index += 1) {
    if (!isBase64Char(compact.charCodeAt(index))) return false;
  }
  return true;
}

export function decodeImageBase64(data: string) {
  const compact = data.replace(/\s+/g, "");
  if (compact.length > MAX_IMAGE_BASE64_LENGTH) {
    throw new HttpError(413, IMAGE_TOO_LARGE_ERROR);
  }
  if (/^data:/i.test(compact)) throw new HttpError(400, IMAGE_BASE64_ERROR);
  if (!isCompactBase64(compact)) throw new HttpError(400, IMAGE_BASE64_ERROR);
  return new Uint8Array(Buffer.from(compact, "base64"));
}
