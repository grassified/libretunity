import { captureIdentity } from "../src/domain/capture.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { readDraft, checkRevision } from "../src/domain/draft.ts";
import { partial, workshop } from "./w1-fixtures.ts";
import { parse, type Draft } from "../src/domain/contracts.ts";

const change = (edit: (draft: Draft) => void, input = workshop) => {
  const d = parse("draft", input.draft);
  edit(d);
  return { ...input, draft: JSON.stringify(d) };
};

test("B: evidence counts code points, including Turkish letters after a supplementary character", () => {
  const { draft, captures } = readDraft(workshop);
  const span = draft.claims[0]!.evidence;
  assert.equal(span.start, 2);
  assert.equal(span.quote, "Işık Çarkı Robotik Atölyesi");
  assert.notEqual(captures[0]!.text.slice(span.start, span.end), span.quote);
  for (const patch of [
    { start: 3 },
    { end: 4000 },
    { start: 29 },
    { start: -1 },
    { quote: span.quote.normalize("NFD") },
    { id: "0".repeat(64) },
    { digest: "f".repeat(64) },
    { sourceId: "other" },
  ])
    assert.throws(() =>
      readDraft(change((d) => Object.assign(d.claims[0]!.evidence, patch))),
    );
  assert.throws(() =>
    readDraft({ ...workshop, inputs: workshop.inputs.slice(1) }),
  );
});

test("B: withhold both alternatives and require a complete conflict and relationship", () => {
  const { draft } = readDraft(workshop);
  assert.deepEqual(draft.conflicts, [
    { field: "/start", claims: ["day-a", "day-b"], state: "unresolved" },
  ]);
  for (const edit of [
    (d: Draft) => d.conflicts.pop(),
    (d: Draft) => d.conflicts[0]!.claims.push("made-up"),
    (d: Draft) => d.relationships[0]!.claims.splice(1, 1, "day-a"),
    (d: Draft) => (d.claims[0]!.id = "other-title"),
    (d: Draft) => d.missing.push("/start"),
    (d: Draft) => d.uncertain.push("/team/min"),
    (d: Draft) => d.claims.splice(1, 1),
  ])
    assert.throws(() => readDraft(change(edit)));
});

test("B: recurring and changed notices are suggestions, never review decisions", () => {
  for (const kind of [
    "recurring",
    "correction",
    "postponement",
    "cancellation",
  ] as const) {
    const { draft } = readDraft(
      change((d) => (d.relationships[0]!.kind = kind)),
    );
    assert.equal(draft.review, "pending");
    assert.equal(draft.conflicts.length, 1);
  }
});

test("B: omitted, uncertain, negative, inapplicable and free remain distinct", () => {
  const { draft } = readDraft(workshop);
  assert.ok(
    !draft.claims.some((c) => c.field === "/deadline" || c.field === "/fee"),
  );
  assert.equal(
    draft.claims.find((c) => c.field === "/team/required")?.value,
    false,
  );
  assert.deepEqual(draft.notApplicable, ["/team/min"]);
  const other = readDraft(partial).draft;
  assert.deepEqual(other.uncertain, ["/eligibility/minAge"]);
  assert.deepEqual(other.claims.map((c) => c.value).slice(0, 3), [
    { free: true },
    ["high-school"],
    ["university"],
  ]);
  assert.ok(other.missing.includes("/official"));
});

test("B: normalized values must match canonical field schemas and precision", () => {
  for (const value of [
    { precision: "day", value: "2027-02-29" },
    { precision: "day", value: "0000-01-01" },
    {
      precision: "instant",
      value: "2027-02-14T01:00:00Z",
      zone: "Europe/Istanbul",
    },
    { precision: "instant", value: "2027-02-14T01:00:00-00:00", zone: "UTC" },
    { precision: "month", value: "2027-13" },
    { precision: "year", value: "2027" },
  ])
    assert.throws(() =>
      readDraft(change((d) => Object.assign(d.claims[3]!, { value }), partial)),
    );
  for (const value of [
    { free: true, minor: 50, currency: "TRY" },
    { free: false, minor: 20 },
    { free: false, currency: "try", minor: 10 },
  ])
    assert.throws(() =>
      readDraft(change((d) => Object.assign(d.claims[0]!, { value }), partial)),
    );
  assert.throws(() =>
    readDraft(
      change((d) =>
        Object.assign(d.claims[6]!, { value: "https://example.org/%0a" }),
      ),
    ),
  );
  assert.throws(() =>
    readDraft(change((d) => Object.assign(d.claims[5]!, { value: "false" }))),
  );
});

test("B: expected revision, stable draft ID and previous context digest must all match", () => {
  const { digest } = readDraft(workshop);
  const next = (delta: object) =>
    change((d) =>
      Object.assign(d, { revision: 2, previousDigest: digest, ...delta }),
    );
  assert.equal(checkRevision(workshop, next({})).draft.revision, 2);
  for (const delta of [
    { revision: 3 },
    { id: "demo-other" },
    { previousDigest: "a".repeat(64) },
  ])
    assert.throws(() => checkRevision(workshop, next(delta)));
});

test("B: identical quotes cannot move onto a later content revision", () => {
  const { draft, captures } = readDraft(workshop);
  const revised = { ...captures[0]!, text: captures[0]!.text + " Düzeltme." };
  Object.assign(revised, captureIdentity(revised));
  draft.captures[0]!.digest = revised.digest;
  const inputs = [
    { ...workshop.inputs[0]!, capture: JSON.stringify(revised) },
    workshop.inputs[1]!,
  ];
  assert.throws(
    () => readDraft({ draft: JSON.stringify(draft), inputs }),
    /Unknown capture revision/,
  );
});

test("B: a second source with matching title stays separate and disputed", () => {
  const { draft, captures } = readDraft(workshop);
  const second = captures[1]!;
  const prior = second.id;
  second.sourceId = "second-source";
  Object.assign(second, captureIdentity(second));
  const source = workshop.inputs[1]!.source.replace(
    "demo-source",
    second.sourceId,
  );
  const input = {
    draft: JSON.stringify(draft).replaceAll(prior, second.id),
    inputs: [workshop.inputs[0]!, { source, capture: JSON.stringify(second) }],
  };
  assert.throws(() => readDraft(input), /Unknown capture revision/);
  const ref = {
    id: second.id,
    sourceId: second.sourceId,
    digest: second.digest,
  };
  draft.captures[1] = ref;
  draft.relationships[0]!.right = second.id;
  for (const c of draft.claims)
    if (c.evidence.id === prior) Object.assign(c.evidence, ref);
  const checked = readDraft({ ...input, draft: JSON.stringify(draft) });
  assert.equal(new Set(checked.captures.map((c) => c.sourceId)).size, 2);
  assert.equal(checked.draft.relationships[0]?.kind, "possible-duplicate");
  assert.equal(checked.draft.conflicts[0]?.state, "unresolved");
});
