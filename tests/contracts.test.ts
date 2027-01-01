import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "../src/domain/contracts.ts";
import { verifyDemo } from "../src/verification/demo.ts";
import { tokens } from "../src/ui/theme.ts";
import { messages } from "../src/ui/messages.ts";
const fixture = (name: string) =>
  readFileSync("fixtures/synthetic/" + name + ".yaml", "utf8");
const source = fixture("source"),
  demo = fixture("demo-robotics"),
  theme = readFileSync("config/libre.yaml", "utf8");

for (const kind of [
  "source",
  "theme",
  "opportunity",
  "community",
  "intake",
] as const) {
  test(kind + " accepts v1 and rejects unknown properties and versions", () => {
    const yaml = kind === "opportunity" ? demo : fixture(kind);
    assert.ok(parse(kind, yaml));
    assert.throws(() => parse(kind, yaml + "\nextra: 0"));
    assert.throws(() => parse(kind, yaml.replace("version: 1", "version: 2")));
  });
}
test("malformed, ambiguous, oversized and unsafe input", () => {
  for (const bad of [
    "[",
    "version: 1",
    "---\nx: 1",
    "a: &x 1\nb: *x",
    "text: !custom hi",
    "x".repeat(65537),
  ])
    assert.throws(() => parse("source", source + "\n" + bad));
  assert.throws(() =>
    parse("intake", fixture("intake").replace("https://", "javascript:")),
  );
  assert.throws(() =>
    parse(
      "community",
      fixture("community").replace("[robotics, training]", "[]"),
    ),
  );
  assert.throws(() => parse("opportunity", demo.replace("02-14", "02-30")));
});
test("missing optional facts, false and inapplicable remain distinct", () => {
  const row = verifyDemo(source, [demo])[0]!;
  assert.equal(row.teamRequired, false);
  assert.deepEqual(row.notApplicable, ["/team/min"]);
  assert.ok(!("fee" in row) && !("eligibility" in row));
  assert.throws(() => verifyDemo(source, [demo + "fee: null\n"]));
});
test("never approve implicitly or export unsupported conflict states", () => {
  for (const state of ["pending", "draft", "rejected"])
    assert.throws(
      () =>
        verifyDemo(source, [
          demo.replace("state: approved", "state: " + state),
        ]),
      /approval/,
    );
  assert.throws(
    () => verifyDemo(source, [demo.replace("action: approve", "action: edit")]),
    /approval/,
  );
  assert.throws(
    () => verifyDemo(source, [demo.replace("demo-source", "unknown")]),
    /evidence/,
  );
  assert.throws(
    () => verifyDemo(source, [demo.replace("/team/min", "/team/required")]),
    /facts/,
  );
  assert.throws(
    () =>
      verifyDemo(source, [
        demo +
          "conflicts: [{field: /deadline, alternatives: [{claim: early, evidenceId: ev-demo}, {claim: late, evidenceId: ev-other}]}]",
      ]),
    /facts/,
  );
  assert.throws(() => verifyDemo(source.replace('"off"', "scheduled"), [demo]));
});
test("stable ID independent of title, duplicate and invalid IDs rejected", () => {
  const changed = demo.replace("Robotik", "Tasarım");
  assert.equal(verifyDemo(source, [changed])[0]?.id, "demo-robotics");
  assert.throws(() => verifyDemo(source, [demo, changed]), /Duplicate/);
  assert.throws(() =>
    verifyDemo(source, [demo.replace("demo-robotics", "../bad")]),
  );
});
test("contrast, assets, CSS and theme boundaries", () => {
  assert.equal(tokens(theme)["--radius"], "14px");
  for (const bad of [
    theme.replace("#112549", "#fffef9"),
    theme.replace("#ffad76", "#101d36"),
    theme.replace("#174be2", "url(x)"),
    ...[
      "assets/logo.png",
      "assets/ridge.svg",
      "assets/../voice-nav-light.svg",
      "https://example.org/x.svg",
      "assets/other.svg",
    ].map((v) => theme.replace("assets/voice-nav-light.svg", v)),
    theme.replace("font: sans", "font: external"),
    theme.replace("#174be2", "#747474"),
    theme.replace("radius: 14", "radius: 17"),
  ])
    assert.throws(() => tokens(bad));
});
test("translation keys match and are populated", () => {
  assert.deepEqual(
    Object.keys(messages.tr).sort(),
    Object.keys(messages.en).sort(),
  );
  for (const dictionary of Object.values(messages))
    assert.ok(Object.values(dictionary).every((s) => s.trim()));
});

test("both reviewed marks and legacy system themes work without content controls", () => {
  const ink = fixture("theme");
  assert.equal(tokens(ink)["--family"], "Georgia, serif");
  assert.equal(
    tokens(ink.replace("serif", "system").replace(/^logo:.*$/m, ""))[
      "--family"
    ],
    "system-ui, sans-serif",
  );
  for (const bad of [
    "approval: true",
    "eligibility: true",
    "categories: [training]",
  ])
    assert.throws(() => tokens(ink + bad));
});

test("the reviewed documentation wordmark retains its approved bytes", async () => {
  const { createHash } = await import("node:crypto");
  assert.equal(
    createHash("sha256")
      .update(readFileSync("docs/voice-wordmark-light.svg"))
      .digest("hex"),
    "a7fff1e622086380b874023e240ac969852fe06788b0acdf2de23b38c3f52627",
  );
});
