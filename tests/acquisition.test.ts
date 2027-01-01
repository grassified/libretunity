import { prepareWorkshop } from "../src/publishing/workshop.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { acquire } from "../src/acquisition/index.ts";
import { compareCaptures, readCapture } from "../src/domain/capture.ts";
import { sample, source } from "./w1-fixtures.ts";

const encoder = new TextEncoder();
const expected = (suffix: string) =>
  readCapture(sample("notice-" + suffix + ".yaml"), source);
const intake = (overrides: object = {}) =>
  encoder.encode(
    JSON.stringify({
      version: 1,
      locale: "tr",
      url: "https://example.org/news/robot",
      text: "Kurgusal atölye / Fictional workshop",
      publicPermission: true,
      ...overrides,
    }),
  );
const base = {
  sourceYaml: source,
  sourceType: "manual",
  retrieved: "2026-12-29T09:00:00Z",
} as const;
const one = (input: Parameters<typeof acquire>[0]) => {
  const [capture, ...rest] = acquire(input);
  assert.ok(capture);
  assert.equal(rest.length, 0);
  return capture;
};

test("acquire: intake examples equal the hand-authored captures", () => {
  for (const suffix of ["a", "b"]) {
    const { entryId, retrieved, published } = expected(suffix);
    assert.ok(entryId && published);
    const capture = one({
      ...base,
      bytes: encoder.encode(sample("intake-" + suffix + ".yaml")),
      entryId,
      retrieved,
      published,
    });
    assert.deepEqual(capture, expected(suffix));
  }
});

test("acquire: repeat, revision and distinct entries", () => {
  const first = one({ ...base, bytes: intake(), entryId: "n" });
  const later = one({
    ...base,
    bytes: intake(),
    entryId: "n",
    retrieved: "2026-12-30T00:00:00Z",
  });
  assert.equal(compareCaptures(first, later), "repeat");
  const edited = one({
    ...base,
    bytes: intake({ text: "Değişti / Changed" }),
    entryId: "n",
  });
  assert.equal(compareCaptures(first, edited), "revision");
  const other = one({ ...base, bytes: intake() });
  assert.equal(compareCaptures(first, other), "distinct");
  assert.equal(other.entryId, undefined);
  assert.deepEqual(other.diagnostics, ["missing-publication"]);
});

test("acquire: exact text is preserved", () => {
  const text = "  İ I\u0307 🤖\r\n\tson  ";
  assert.equal(one({ ...base, bytes: intake({ text }) }).text, text);
});

test("acquire: assertions never grant acquisition", () => {
  const capture = one({
    ...base,
    bytes: intake({ publicPermission: false }),
  });
  assert.deepEqual(capture.assertions, {
    acquisition: false,
    publicPermission: false,
  });
});

test("acquire: invalid bytes are rejected", () => {
  for (const bytes of [
    new Uint8Array(),
    Uint8Array.of(0xff, 0xfe, 0x00),
    Uint8Array.of(...intake(), 0xc3),
    encoder.encode("<!DOCTYPE rss><rss/>"),
    encoder.encode("text: [unclosed"),
  ])
    assert.throws(() => acquire({ ...base, bytes }));
});

test("acquire: origin, unknown source and missing references", () => {
  for (const overrides of [
    { url: "https://different.example/news" },
    { url: "http://example.org/news" },
    { url: undefined },
    { text: undefined },
    { text: " " },
    { locale: undefined },
    { sourceId: "submitter-choice" },
  ])
    assert.throws(() => acquire({ ...base, bytes: intake(overrides) }));
  for (const sourceYaml of ["", "id: unknown-source"])
    assert.throws(() => acquire({ ...base, bytes: intake(), sourceYaml }));
});

test("acquire: RSS, bad timestamps and bad entry IDs are rejected", () => {
  const bytes = intake();
  for (const overrides of [
    { sourceType: "rss-fixture" },
    { retrieved: "2026-12-29" },
    { published: "2027-01-01T00:00:00Z" },
    { entryId: "" },
    { entryId: "x".repeat(129) },
  ] as const)
    assert.throws(() => acquire({ ...base, bytes, ...overrides }));
});

test("acquire: 4000 code point and 64 KiB limits", () => {
  const text = "🤖".repeat(4000);
  assert.equal(one({ ...base, bytes: intake({ text }) }).text, text);
  assert.throws(() =>
    acquire({ ...base, bytes: intake({ text: text + "a" }) }),
  );
  const padded = (size: number) => {
    const bytes = new Uint8Array(size).fill(0x20);
    bytes.set(intake());
    return bytes;
  };
  assert.equal(acquire({ ...base, bytes: padded(65536) }).length, 1);
  assert.throws(() => acquire({ ...base, bytes: padded(65537) }), /64 KiB/);
});

test("the workshop rejects a well-formed unregistered source", () => {
  const entry = {
    bytes: Buffer.from(sample("intake-a.yaml")),
    entryId: "notice-a",
    retrieved: "2026-12-29T09:00:00Z",
  };
  assert.throws(
    () =>
      prepareWorkshop("other-source", [
        entry,
        { ...entry, entryId: "notice-b" },
      ]),
    /Invalid workshop input/,
  );
});
