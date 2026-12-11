import assert from "node:assert/strict";
import test from "node:test";
import { HttpError } from "./http.ts";
import { decodeImageBase64 } from "./image-base64.ts";
import {
  IMAGE_TOO_LARGE_ERROR,
  MAX_IMAGE_BASE64_LENGTH,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_DATA_LENGTH,
} from "./image-upload.ts";

test("decodeImageBase64 accepts base64 and ignores whitespace", () => {
  const bytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const encoded = Buffer.from(bytes).toString("base64");
  const spaced = `${encoded.slice(0, 4)}\n ${encoded.slice(4)}`;

  assert.deepEqual(decodeImageBase64(encoded), bytes);
  assert.deepEqual(decodeImageBase64(spaced), bytes);
});

test("decodeImageBase64 rejects empty and whitespace-only input", () => {
  for (const data of ["", "   \n\t"]) {
    assert.throws(
      () => decodeImageBase64(data),
      (error: unknown) =>
        error instanceof HttpError && error.message === "Image data is not valid base64.",
    );
  }
});

test("decodeImageBase64 rejects an oversized payload before decoding", () => {
  const oversized = "A".repeat(MAX_IMAGE_BASE64_LENGTH + 1);
  assert.throws(
    () => decodeImageBase64(oversized),
    (error: unknown) => {
      assert.ok(error instanceof HttpError);
      assert.equal(error.status, 413);
      assert.equal(error.message, IMAGE_TOO_LARGE_ERROR);
      return true;
    },
  );
  assert.throws(
    () => decodeImageBase64("!".repeat(MAX_IMAGE_BASE64_LENGTH + 1)),
    (error: unknown) => error instanceof HttpError && error.status === 413,
  );
  assert.throws(
    () => decodeImageBase64(`data:image/png;base64,${oversized}`),
    (error: unknown) => error instanceof HttpError && error.status === 413,
  );
  const payload = new Uint8Array(MAX_IMAGE_BYTES);
  payload[0] = 0xff;
  const encoded = Buffer.from(payload).toString("base64");
  assert.equal(encoded.length, MAX_IMAGE_BASE64_LENGTH);
  const decoded = decodeImageBase64(`${encoded.slice(0, 64)}\n${encoded.slice(64)}`);
  assert.equal(decoded.byteLength, MAX_IMAGE_BYTES);
  assert.equal(decoded[0], 0xff);
});

test("a line-wrapped 8 MB image stays inside the base64 body cap", () => {
  const payload = new Uint8Array(MAX_IMAGE_BYTES);
  payload[1] = 0xd8;
  const encoded = Buffer.from(payload).toString("base64");
  const lines: string[] = [];
  for (let index = 0; index < encoded.length; index += 64) {
    lines.push(encoded.slice(index, index + 64));
  }
  const wrapped = lines.join("\n");
  assert.ok(wrapped.length <= MAX_IMAGE_DATA_LENGTH);
  assert.equal(wrapped.length > MAX_IMAGE_BASE64_LENGTH, true);
  const decoded = decodeImageBase64(wrapped);
  assert.equal(decoded.byteLength, MAX_IMAGE_BYTES);
  assert.equal(decoded[1], 0xd8);
});

test("decodeImageBase64 rejects invalid base64 and a data URL prefix", () => {
  for (const data of [
    "!!!!",
    "abc",
    "====",
    "A===",
    "A=AA",
    "data:image/png;base64,aGVsbG8=",
    "  data:image/gif;base64,aGk=",
  ]) {
    assert.throws(
      () => decodeImageBase64(data),
      (error: unknown) => {
        assert.ok(error instanceof HttpError);
        assert.equal(error.status, 400);
        assert.equal(error.message, "Image data is not valid base64.");
        return true;
      },
    );
  }
});
