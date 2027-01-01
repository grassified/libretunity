import { parse } from "../src/domain/contracts.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  captureIdentity,
  compareCaptures,
  readCapture,
} from "../src/domain/capture.ts";
import { sample, source } from "./w1-fixtures.ts";
const yaml = sample("notice-a.yaml");
const notice = readCapture(yaml, source);
const encode = (overrides: object) => {
  const candidate = { ...notice, ...overrides };
  return JSON.stringify({ ...candidate, ...captureIdentity(candidate) });
};

test("A: independent UTF-8 digest vector, stable repeat, revision and distinct entry", () => {
  assert.equal(
    notice.digest,
    "532892f093a46cf76ec3d3b696aa6f37e042d94aa7c6730d350291418a254b94",
  );
  const repeated = readCapture(
    encode({ retrieved: "2026-12-31T00:00:00Z" }),
    source,
  );
  assert.equal(compareCaptures(notice, repeated), "repeat");
  for (const text of [
    notice.text.normalize("NFD"),
    notice.text + "\r\n",
    notice.text.replace("02-14", "02-15"),
  ])
    assert.equal(
      compareCaptures(notice, readCapture(encode({ text }), source)),
      "revision",
    );
  for (const entryId of ["notice-b", undefined])
    assert.equal(
      compareCaptures(notice, readCapture(encode({ entryId }), source)),
      "distinct",
    );
  assert.throws(() => readCapture(yaml.replace("02-14", "02-15"), source));
  assert.throws(() =>
    readCapture(yaml.replace("notice-a", "notice-c"), source),
  );
});

test("A: bounded plain text only and closed, versioned records", () => {
  assert.equal(
    Array.from(readCapture(encode({ text: "🤖".repeat(4000) }), source).text)
      .length,
    4000,
  );
  for (const bad of [
    { text: " " },
    { text: "İ".repeat(4001) },
    { version: 2 },
    { mediaType: "text/html" },
    { published: "2027-02-29T10:00:00Z" },
    { retrieved: "2026-12-28" },
    { published: "2027-01-01T00:00:00Z" },
    { entryId: "x".repeat(129) },
    { approved: true },
    { provenance: "offline-fixture" },
    { diagnostics: ["token"] },
  ])
    assert.throws(() => readCapture(encode(bad), source));
  assert.throws(() => readCapture(yaml + "#".repeat(65536), source));
});

test("A: unknown sources, unsafe URLs and mismatched RSS provenance fail", () => {
  for (const url of [
    "http://example.org",
    "https://example.org@fake.example/x",
    "https://example.org/%0d",
    "https://127.0.0.1/x",
    "https://different.example/x",
    "javascript:alert(0)",
  ])
    assert.throws(() => readCapture(encode({ url }), source));
  assert.throws(() => readCapture(encode({ sourceId: "another" }), source));
  const rss = encode({
    sourceType: "rss-fixture",
    provenance: "offline-fixture",
    published: undefined,
    locale: undefined,
  });
  assert.throws(() => readCapture(rss, source));
  const record = readCapture(
    rss,
    source.replace("adapter: html", "adapter: rss"),
  );
  assert.equal(record.published, undefined);
  assert.equal(record.locale, undefined);
  assert.equal(record.assertions.publicPermission, true);
  assert.ok(!("review" in record));
});

test("A: the two proposed intake examples agree with the hand-authored captures", () => {
  for (const suffix of ["a", "b"]) {
    const intake = parse("intake", sample("intake-" + suffix + ".yaml"));
    const expected = readCapture(sample("notice-" + suffix + ".yaml"), source);
    assert.equal(intake.text, expected.text);
    assert.equal(intake.url, expected.url);
    assert.equal(intake.publicPermission, expected.assertions.publicPermission);
  }
});
