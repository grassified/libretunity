import test from "node:test";
import assert from "node:assert/strict";
import { discover } from "../src/discovery/catalog.ts";
import { index } from "../src/discovery/index.ts";
import { messages } from "../src/ui/messages.ts";
import { readDiscover } from "../src/domain/discover.ts";
import { localText } from "../src/io/local.ts";

test("discovery presents the validated projection in both languages", () => {
  const expected = readDiscover(
    localText("fixtures/synthetic/w1/discover.json"),
  );
  assert.deepEqual(discover, expected);
  for (const locale of ["tr", "en"] as const) {
    const [item] = index(discover.items, locale);
    assert.equal(item?.id, "demo-wheel");
    assert.equal(item?.day, "2027-02-14");
    assert.equal(item?.status, "scheduled");
    assert.equal(item?.source.url, "https://example.org/news/robot");
    assert.ok(item?.unknown.includes("/deadline"));
    assert.ok(messages[locale].scheduled);
  }
});

test("empty catalogs stay empty and invalid projections are rejected", () => {
  const empty = readDiscover('{"version":1,"synthetic":true,"items":[]}');
  assert.deepEqual(index(empty.items, "tr"), []);
  assert.deepEqual(index(empty.items, "en"), []);
  assert.throws(() =>
    readDiscover(JSON.stringify({ ...discover, private: true })),
  );
});
