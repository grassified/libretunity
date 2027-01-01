import test from "node:test";
import assert from "node:assert/strict";
import { readDiscover } from "../src/domain/discover.ts";
import { index } from "../src/discovery/index.ts";
import { messages } from "../src/ui/messages.ts";
import { localText } from "../src/io/local.ts";

const json = localText("fixtures/synthetic/w1/discover.json");
test("C: both locales share one day, status, source and explicit unknowns", () => {
  const { items } = readDiscover(json);
  for (const locale of ["tr", "en"] as const) {
    const [item] = index(items, locale);
    assert.equal(
      item!.title[locale],
      locale === "tr"
        ? "Işık Çarkı Robotik Atölyesi"
        : "Light Wheel Robotics Workshop",
    );
    assert.equal(item!.day, "2027-02-14");
    assert.equal(item!.status, "scheduled");
    assert.equal(item!.source.url, "https://example.org/news/robot");
    assert.ok(item!.unknown.includes("/deadline"));
    assert.ok(!("deadline" in item!));
    assert.equal(
      messages[locale].robotics,
      locale === "tr" ? "Robotik" : "Robotics",
    );
  }
});

test("C: closed synthetic JSON rejects private fields, missing translations, duplicate IDs and unsafe links", () => {
  const catalog = readDiscover(json);
  const item = catalog.items[0]!;
  for (const patch of [
    { review: { ...item.review, reviewer: "private" } },
    { review: { ...item.review, state: "pending" } },
    { evidence: [] },
    { diagnostics: [] },
    {
      source: {
        ...item.source,
        url: "https://example.org/private?token=example",
      },
    },
    { title: { tr: "Tek" } },
    { day: "2027-02-30" },
    { unknown: [] },
    { status: "approved" },
  ])
    assert.throws(() =>
      readDiscover(
        JSON.stringify({ ...catalog, items: [{ ...item, ...patch }] }),
      ),
    );
  for (const patch of [
    { version: 2 },
    { synthetic: false },
    { items: [item, item] },
  ])
    assert.throws(() => readDiscover(JSON.stringify({ ...catalog, ...patch })));
  assert.throws(() => readDiscover("version: 1"));
  assert.deepEqual(
    readDiscover(JSON.stringify({ ...catalog, items: [] })).items,
    [],
  );
});
