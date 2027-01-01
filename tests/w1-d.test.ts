import test from "node:test";
import assert from "node:assert/strict";
import { parse } from "../src/domain/contracts.ts";
import { readDraft } from "../src/domain/draft.ts";
import { syntheticReview } from "../src/verification/synthetic.ts";
import { verifyDemo } from "../src/verification/demo.ts";
import { catalog as legacy, pinnedDemo } from "../src/publishing/demo.ts";
import { workshop, partial, decision, sample, source } from "./w1-fixtures.ts";

test("D: no document or rights assertion confers approval", () => {
  const r = syntheticReview();
  for (const token of [
    true,
    undefined,
    { approved: true },
    decision,
    sample("canonical.yaml"),
  ])
    assert.throws(() => r.publish(workshop, token));
  for (const draft of [
    workshop.draft + "approved: true\n",
    workshop.draft.replace("pending", "approved"),
    workshop.draft.replace("unverified", "verified"),
    sample("canonical.yaml"),
  ])
    assert.throws(() => readDraft({ ...workshop, draft }));
  assert.equal(r.state, "pending");
});

test("D: refuse unresolved or fabricated choices, incomplete proof and ambiguous identity", () => {
  for (const override of [
    { resolutions: [] },
    {
      resolutions: [
        { field: "/start", chosenClaim: "team", reason: "invalid" },
      ],
    },
    {
      resolutions: [
        { field: "/start", chosenClaim: "day-b", reason: "incomplete proof" },
      ],
    },
    { sameEvent: false },
    { rights: "submitted" },
    { reviewer: "imported" },
    { revision: 2 },
    { digest: "x" },
    { id: "demo-other" },
    { at: "2026-12-29T09:05:00Z" },
  ]) {
    const r = syntheticReview();
    assert.throws(() =>
      r.approve(workshop, Object.assign({}, decision, override)),
    );
    assert.equal(r.state, "pending");
  }
  const { draft, digest } = readDraft(partial);
  assert.throws(() =>
    syntheticReview().approve(partial, {
      ...decision,
      id: draft.id,
      digest,
      resolutions: [],
    }),
  );
});

test("D: approved facts, evidence, source and assertions are bound to exact input bytes", () => {
  const r = syntheticReview();
  const token = r.approve(workshop, decision);
  const changes = [
    {
      ...workshop,
      draft: workshop.draft.replace("Light Wheel", "Other Wheel"),
    },
    {
      ...workshop,
      draft: workshop.draft.replace("method: human", "method: rule"),
    },
    { ...workshop, draft: workshop.draft + "\n" },
    {
      ...workshop,
      inputs: workshop.inputs.map((i) => ({
        ...i,
        source: i.source.replace("Example Lab", "Other Lab"),
      })),
    },
    {
      ...workshop,
      inputs: workshop.inputs.map((i) => ({
        ...i,
        capture: i.capture.replace(
          "publicPermission: true",
          "publicPermission: false",
        ),
      })),
    },
  ];
  for (const changed of changes) {
    assert.notEqual(readDraft(changed).digest, decision.digest);
    assert.throws(() => r.publish(changed, token), /Stale/);
    assert.throws(() => syntheticReview().approve(changed, decision));
  }
});

test("D: copied, cross-session, withdrawn, rejected and superseded receipts cannot publish", () => {
  const r = syntheticReview();
  const token = r.approve(workshop, decision);
  assert.throws(() => r.publish(workshop, structuredClone(token)));
  for (const state of ["withdrawn", "superseded", "rejected"] as const) {
    const other = syntheticReview();
    const receipt =
      state === "rejected" ? undefined : other.approve(workshop, decision);
    assert.throws(() => other.publish(workshop, token));
    other.close(state);
    assert.equal(other.state, state);
    assert.throws(() => other.publish(workshop, receipt));
    assert.throws(() => other.approve(workshop, decision));
  }
});

test("D: deterministic simulated resolution yields validated YAML and exact public projection once", () => {
  function exercise() {
    const r = syntheticReview();
    assert.equal(readDraft(workshop).digest, decision.digest);
    assert.throws(
      () => r.approve(workshop, { ...decision, resolutions: [] }),
      /Unresolved/,
    );
    const token = r.approve(workshop, decision);
    assert.equal(r.state, "approved");
    const result = r.publish(workshop, token);
    assert.throws(() => r.publish(workshop, token));
    assert.throws(() => r.approve(workshop, decision));
    return result;
  }
  const result = exercise();
  assert.equal(JSON.stringify(result), JSON.stringify(exercise()));
  assert.equal(result.yaml, sample("canonical.yaml"));
  assert.deepEqual(result.catalog, JSON.parse(sample("discover.json")));
  assert.equal(parse("opportunity", result.yaml).team?.required, false);
  assert.equal(verifyDemo(source, [result.yaml])[0]?.day, "2027-02-14");
  assert.throws(() =>
    verifyDemo(source, [
      result.yaml.replace("state: approved", "state: pending"),
    ]),
  );
  assert.doesNotMatch(
    JSON.stringify(result),
    /PRIVATE-SENTINEL|synthetic-editor|2027-02-15|notice-a|publicPermission|day-b|diagnostics|claims|resolution|review-state/i,
  );
  assert.doesNotMatch(
    JSON.stringify(result.catalog),
    /evidence|locator|history|digest|retrieved/i,
  );
  assert.deepEqual(
    legacy.items.map((i) => i.id),
    ["demo-robotics"],
  );
  assert.ok(!("unknown" in legacy.items[0]!));
});

test("D: a forged approved replacement cannot enter the existing fixed route", () => {
  const yaml = sample("canonical.yaml").replace("demo-wheel", "demo-robotics");
  assert.equal(verifyDemo(source, [yaml])[0]?.id, "demo-robotics");
  assert.throws(() => pinnedDemo(source, yaml), /Unexpected demo revision/);
});

test("D: a private replacement title cannot ride on an unrelated valid quote", () => {
  const edited = {
    ...workshop,
    draft: workshop.draft.replace("Light Wheel", "PRIVATE-SENTINEL"),
  };
  const { digest } = readDraft(edited);
  assert.throws(
    () => syntheticReview().approve(edited, { ...decision, digest }),
    /Unsupported public evidence/,
  );
});
