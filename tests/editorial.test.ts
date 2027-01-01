import { sha256 } from "../src/domain/capture.ts";
import { pinnedWorkshop } from "../src/publishing/discover.ts";
import assert from "node:assert/strict";
import test from "node:test";
import {
  mkdtempSync,
  rmSync,
  writeFileSync,
  mkdirSync,
  readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readDraft } from "../src/domain/draft.ts";
import { readDiscover } from "../src/domain/discover.ts";
import { parse } from "../src/domain/contracts.ts";
import { editorial, readEdition } from "../src/publishing/editorial.ts";
import { decision, workshop, sample, source } from "./w1-fixtures.ts";

function workspace(t: test.TestContext) {
  const root = mkdtempSync(join(tmpdir(), "edition-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}
test("D: independently reopen exact YAML and public JSON, reject replay and forged output", (t) => {
  const root = workspace(t);
  const editor = editorial(root);
  const rival = editorial(root);
  const token = editor.approve(workshop, decision);
  const other = rival.approve(workshop, decision);
  assert.throws(() => editor.publish(workshop, structuredClone(token)));
  assert.throws(() =>
    editor.publish({ ...workshop, draft: workshop.draft + "\n" }, token),
  );
  const head = editor.publish(workshop, token);
  assert.throws(() => editor.publish(workshop, token));
  assert.throws(() => rival.publish(workshop, other));
  assert.throws(() => editorial(root));
  const yaml = readFileSync(join(root, "v1/canonical.yaml"), "utf8");
  assert.equal(yaml, sample("canonical.yaml"));
  const json = readFileSync(join(root, "v1/discover.json"), "utf8");
  assert.deepEqual(readDiscover(json), JSON.parse(sample("discover.json")));
  assert.deepEqual(readEdition(root, head), readDiscover(json));
  assert.doesNotMatch(
    json,
    /private-sentinel|evidence|claims|history|digest|synthetic-editor/i,
  );
  writeFileSync(
    join(root, "v1/discover.json"),
    json.replace("Light Wheel", "Other Wheel"),
  );
  assert.throws(() => readEdition(root, head));
  writeFileSync(
    join(root, "v1/canonical.yaml"),
    yaml.replace("Light Wheel", "Other Wheel"),
  );
  assert.throws(() => readEdition(root, head));
});
test("D: correction requires prior context and new review, withdrawal is terminal", (t) => {
  const root = workspace(t);
  const first = editorial(root);
  const head = first.publish(workshop, first.approve(workshop, decision));
  // An actual change to the supported title, with refreshed evidence.
  const before = parse("capture", workshop.inputs[0]!.capture);
  const text = before.text.replace("Light Wheel", "Light Gears");
  const digest = sha256(text);
  const update = (value: string) =>
    value
      .replaceAll("Light Wheel", "Light Gears")
      .replaceAll(before.digest, digest);
  const next = {
    ...workshop,
    inputs: workshop.inputs.map((i, index) =>
      index === 0 ? { ...i, capture: update(i.capture) } : i,
    ),
    draft: update(workshop.draft).replace(
      "revision: 1",
      "revision: 2\npreviousDigest: " + decision.digest,
    ),
  };
  const revised = {
    ...decision,
    revision: 2,
    digest: readDraft(next).digest,
    at: "2026-12-30T10:00:00Z",
  };
  const editor = editorial(root, head);
  assert.throws(() => editor.approve(next, decision));
  assert.throws(() => editor.approve(next, { ...revised, resolutions: [] }));
  assert.throws(() =>
    editor.approve(next, { ...revised, at: "2026-12-29T09:59:00Z" }),
  );
  const stale = {
    ...next,
    draft: next.draft.replace(decision.digest, "0".repeat(64)),
  };
  assert.throws(() =>
    editor.approve(stale, { ...revised, digest: readDraft(stale).digest }),
  );
  const latest = editor.publish(next, editor.approve(next, revised));
  assert.throws(() => readEdition(root, head));
  assert.equal(readEdition(root, latest).items[0]?.revision, 3);
  assert.match(readEdition(root, latest).items[0]!.title.en, /Light Gears/);
  assert.equal(
    parse("opportunity", readFileSync(join(root, "v2/canonical.yaml"), "utf8"))
      .review.at,
    revised.at,
  );
  assert.equal(
    readFileSync(join(root, "v1/canonical.yaml"), "utf8"),
    sample("canonical.yaml"),
  );
  const withdrawn = editorial(root, latest).withdraw();
  assert.deepEqual(readEdition(root, withdrawn).items, []);
  assert.throws(() => editorial(root, withdrawn));
  assert.throws(() => readEdition(root, latest));
});
test("D: interrupted staging cannot replace a good edition or authorize another", (t) => {
  const root = workspace(t);
  const editor = editorial(root);
  const head = editor.publish(workshop, editor.approve(workshop, decision));
  const session = editorial(root, head);
  mkdirSync(join(root, ".stage-abandoned"));
  writeFileSync(join(root, ".stage-abandoned/discover.json"), "{}");
  mkdirSync(join(root, ".lock"));
  assert.throws(() => session.withdraw());
  rmSync(join(root, ".lock"), { recursive: true });
  assert.equal(readEdition(root, head).items.length, 1);
  assert.deepEqual(readEdition(root, session.withdraw()).items, []);
});

test("D: the static route is pinned independently of serialized approval", () => {
  const yaml = sample("canonical.yaml");
  assert.deepEqual(
    pinnedWorkshop(source, yaml),
    JSON.parse(sample("discover.json")),
  );
  assert.throws(() =>
    pinnedWorkshop(source, yaml.replace("Light Wheel", "Other Wheel")),
  );
  assert.throws(() => pinnedWorkshop(source + "\n", yaml));
});

test("D: a verbatim private marker is still withheld", (t) => {
  const editor = editorial(workspace(t));
  const draft = parse("draft", workshop.draft);
  const title = draft.claims.find((c) => c.field === "/translations/0/title")!;
  const marker = "PRIVATE-SENTINEL";
  const points = Array.from(parse("capture", workshop.inputs[0]!.capture).text);
  Object.assign(title, {
    value: marker,
    evidence: {
      ...title.evidence,
      quote: marker,
      start: points.length - marker.length,
      end: points.length,
    },
  });
  const input = { ...workshop, draft: JSON.stringify(draft) };
  const { digest } = readDraft(input);
  assert.throws(
    () => editor.approve(input, { ...decision, digest }),
    /Private marker/,
  );
});

test("D: same-event assertion alone cannot join unrelated notices", (t) => {
  const draft = readDraft(workshop).draft;
  draft.relationships = [];
  const input = { ...workshop, draft: JSON.stringify(draft) };
  assert.throws(
    () =>
      editorial(workspace(t)).approve(input, {
        ...decision,
        digest: readDraft(input).digest,
      }),
    /Unsupported synthetic approval/,
  );
});
