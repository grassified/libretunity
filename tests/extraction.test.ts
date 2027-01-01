import assert from "node:assert/strict";
import test from "node:test";
import { captureIdentity, readCapture } from "../src/domain/capture.ts";
import {
  checkRevision,
  readDraft,
  type ReviewInput,
} from "../src/domain/draft.ts";
import { extract, extractDraft } from "../src/extraction/index.ts";
import { partial, workshop } from "./w1-fixtures.ts";

const capturesFor = (inputs: ReviewInput["inputs"]) =>
  inputs.map(({ capture, source }) => readCapture(capture, source));

function withText(input: ReviewInput["inputs"][number], text: string) {
  const capture = { ...readCapture(input.capture, input.source), text };
  return {
    ...input,
    capture: JSON.stringify({ ...capture, ...captureIdentity(capture) }),
  };
}

function analyze(inputs: ReviewInput["inputs"], zone?: string) {
  return extractDraft(inputs, zone).draft;
}

test("extracts the workshop fixture facts and keeps both disputed days pending", () => {
  const expected = readDraft(workshop).draft;
  const actual = analyze(workshop.inputs);
  const fact = ({ field, value, evidence }: (typeof actual.claims)[number]) =>
    JSON.stringify([field, value, evidence]);
  const facts = new Set(actual.claims.map(fact));
  for (const claim of expected.claims)
    assert.ok(facts.has(fact(claim)), claim.id);
  assert.deepEqual(actual.missing, expected.missing);
  assert.deepEqual(actual.uncertain, expected.uncertain);
  assert.deepEqual(actual.notApplicable, expected.notApplicable);
  assert.equal(actual.review, "pending");
  assert.deepEqual(actual.conflicts, [
    {
      field: "/start",
      claims: actual.claims
        .filter((claim) => claim.field === "/start")
        .map((claim) => claim.id),
      state: "unresolved",
    },
  ]);
  assert.equal(actual.relationships.length, 1);
  assert.equal(actual.relationships[0]?.kind, "possible-duplicate");
  assert.equal(actual.captures.length, 2);
  assert.deepEqual(extract(capturesFor(workshop.inputs).reverse()), actual);
});

test("extracts explicit exclusions and free admission while preserving uncertain age", () => {
  const expected = readDraft(partial).draft;
  const actual = analyze(partial.inputs, "Europe/Istanbul");
  assert.deepEqual(
    actual.claims.map(({ field, value, evidence }) => ({
      field,
      value,
      evidence,
    })),
    expected.claims.map(({ field, value, evidence }) => ({
      field,
      value,
      evidence,
    })),
  );
  assert.deepEqual(actual.uncertain, expected.uncertain);
  assert.deepEqual(actual.missing, expected.missing);
  assert.deepEqual(actual.diagnostics, expected.diagnostics);
  assert.deepEqual(analyze(partial.inputs).uncertain, [
    "/eligibility/minAge",
    "/start",
  ]);
  assert.deepEqual(analyze(partial.inputs, "UTC").uncertain, [
    "/eligibility/minAge",
    "/start",
  ]);
});

test("does not extract dates or rules from qualifiers or retrieval metadata", () => {
  const input = withText(
    partial.inputs[0]!,
    "Ücretsiz değilse duyurulacak. Lise öğrencileri katılabilir mi? Takım gerekmiyor sanılıyor. Başlangıç 2027-02-29.",
  );
  const draft = analyze([input]);
  assert.deepEqual(draft.claims, []);
  assert.deepEqual(draft.uncertain, ["/start"]);
});

test("preserves month precision separately from explicit deadlines", () => {
  const input = withText(
    partial.inputs[0]!,
    "Başlangıç: 2027-03. Son başvuru: 2027-02-24.",
  );
  assert.deepEqual(
    analyze([input]).claims.map(({ field, value }) => [field, value]),
    [
      ["/start", { precision: "month", value: "2027-03" }],
      ["/deadline", { precision: "day", value: "2027-02-24" }],
    ],
  );
});

test("uses code-point offsets after an emoji and a decomposed character", () => {
  const input = withText(
    partial.inputs[0]!,
    "🤖 e\u0301.\r\nEtkinlik: Is\u0327ık Çarkı",
  );
  const claim = analyze([input]).claims[0];
  assert.equal(claim?.value, "Is\u0327ık Çarkı");
  assert.equal(claim.evidence.start, 7);
  assert.equal(claim.evidence.quote, "Etkinlik: Is\u0327ık Çarkı");
});

test("explicit annual editions remain separate and can be suggested as recurring", () => {
  const inputs = workshop.inputs.map((input, index) =>
    withText(
      input,
      `Yıllık etkinlik: Işık Çarkı Robotik Atölyesi. Başlangıç: ${2027 + index}-02-14.`,
    ),
  );
  const draft = analyze(inputs);
  assert.deepEqual(
    draft.relationships.map(({ kind }) => kind),
    ["recurring"],
  );
  assert.equal(draft.captures.length, 2);
  assert.equal(draft.conflicts[0]?.state, "unresolved");
});

test("a matching title in different years does not establish annual recurrence", () => {
  const inputs = workshop.inputs.map((input, index) =>
    withText(
      input,
      `Etkinlik: Işık Çarkı Robotik Atölyesi. Başlangıç: ${2027 + index}-02-14.`,
    ),
  );
  const draft = analyze(inputs);
  assert.deepEqual(
    draft.relationships.map(({ kind }) => kind),
    ["possible-duplicate"],
  );
  assert.equal(draft.conflicts[0]?.state, "unresolved");
});

test("changed evidence invalidates old claims and requires a new review context", () => {
  const before = {
    inputs: workshop.inputs,
    draft: JSON.stringify(analyze(workshop.inputs)),
  };
  const listed = readDraft(before);
  const input = workshop.inputs[0]!;
  const updated = withText(
    input,
    capturesFor([input])[0]!.text.replace("2027-02-14", "2027-02-16"),
  );
  const inputs = [updated, workshop.inputs[1]!];
  const after = analyze(inputs);
  assert.equal(after.id, listed.draft.id);
  assert.equal(after.review, "pending");
  assert.throws(
    () => readDraft({ ...before, inputs }),
    /Unknown capture revision/,
  );
  const next = checkRevision(before, {
    inputs,
    draft: JSON.stringify({
      ...after,
      revision: 2,
      previousDigest: listed.digest,
    }),
  });
  assert.notEqual(next.digest, listed.digest);
});

test("rejects duplicate capture IDs and out-of-range capture counts", () => {
  const [capture] = capturesFor(partial.inputs);
  assert.throws(
    () => extract([capture!, capture!]),
    /Duplicate capture identity/,
  );
  assert.throws(() => extract([]), /Expected one to eight captures/);
  assert.throws(
    () => extract(Array(9).fill(capture!)),
    /Expected one to eight captures/,
  );
});

test("a valid date cannot hide a second source's ambiguous date", () => {
  const other = withText(workshop.inputs[1]!, "Başlangıç: 02/03/27.");
  const capture = {
    ...readCapture(other.capture, other.source),
    sourceId: "second-source",
  };
  const inputs = [
    workshop.inputs[0]!,
    {
      source: other.source.replace("demo-source", "second-source"),
      capture: JSON.stringify({ ...capture, ...captureIdentity(capture) }),
    },
  ];
  const draft = analyze(inputs);
  assert.deepEqual(draft.uncertain, ["/start"]);
  assert.deepEqual(draft.diagnostics, ["ambiguous-date"]);
  assert.equal(
    draft.claims.find((c) => c.field === "/start")?.evidence.quote,
    "2027-02-14",
  );
  assert.deepEqual(analyze(inputs.reverse()), draft);
});

test("negative admission and conflicting education evidence stay explicit", () => {
  const draft = analyze(
    workshop.inputs.map((input, i) =>
      withText(
        input,
        i
          ? "Ücretsiz değil. Lise öğrencileri katılamaz."
          : "Ücretsiz. Lise öğrencileri katılabilir.",
      ),
    ),
  );
  assert.deepEqual(
    draft.claims.filter((c) => c.field === "/fee").map((c) => c.value),
    [{ free: true }, { free: false }],
  );
  assert.equal(draft.conflicts[0]?.field, "/fee");
  assert.ok(draft.claims.some((c) => c.field === "/eligibility/education"));
  assert.ok(
    draft.claims.some((c) => c.field === "/eligibility/excludedEducation"),
  );
  assert.ok(draft.diagnostics.includes("unsupported-rule"));
});
