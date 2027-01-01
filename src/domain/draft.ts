import { isDeepStrictEqual } from "node:util";
import {
  parse,
  type Capture,
  type CaptureRef,
  type Claim,
  type Draft,
  type Field,
} from "./contracts.ts";
import { readCapture, sha256 } from "./capture.ts";

export type ReviewInput = {
  draft: string;
  inputs: readonly { capture: string; source: string }[];
};
export const requiredFields: readonly Field[] = [
  "/original/title",
  "/translations/0/title",
  "/organizer/name",
  "/categories",
  "/start",
  "/team/required",
  "/official",
  "/status",
];

function checkValue(claim: Claim) {
  switch (claim.field) {
    case "/start":
    case "/end":
    case "/deadline": {
      const date = claim.value;
      if (date.value.startsWith("0000-")) throw Error("Invalid year");
      if (date.precision === "instant") {
        const local = new Intl.DateTimeFormat("sv-SE", {
          timeZone: date.zone,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23",
        }).format(new Date(date.value));
        if (local.replace(" ", "T") !== date.value.slice(0, 19))
          throw Error("Offset and zone disagree");
      }
      break;
    }
    case "/fee": {
      const { free, minor, currency } = claim.value;
      if (
        (minor === undefined) !== (currency === undefined) ||
        (minor !== undefined && (minor === 0) !== free)
      )
        throw Error("Inconsistent fee");
      break;
    }
  }
}

function checkReconciliation(draft: Draft) {
  const {
    claims,
    conflicts,
    relationships,
    missing,
    uncertain,
    notApplicable,
  } = draft;
  const absent = [...missing, ...uncertain, ...notApplicable];
  if (
    new Set(absent).size !== absent.length ||
    // A precise passage and an ambiguous one can concern the same date.
    claims.some(
      ({ field }) =>
        absent.includes(field) &&
        !(
          uncertain.includes(field) &&
          draft.diagnostics.includes("ambiguous-date") &&
          ["/start", "/end", "/deadline"].includes(field)
        ),
    ) ||
    requiredFields.some(
      (f) =>
        !claims.some((c) => c.field === f) &&
        !missing.includes(f) &&
        !uncertain.includes(f),
    )
  )
    throw Error("Inconsistent missing fields");

  // Require the full set of alternatives even when an importer omits the conflict.
  const disputed = new Set<Field>();
  for (const field of new Set(claims.map((c) => c.field))) {
    const group = claims.filter((c) => c.field === field);
    if (group.every((c) => isDeepStrictEqual(c.value, group[0]?.value)))
      continue;
    const conflict = conflicts.find((c) => c.field === field);
    if (
      !conflict ||
      conflict.claims.length !== group.length ||
      group.some((c) => !conflict.claims.includes(c.id))
    )
      throw Error("Missing conflicting claims");
    disputed.add(field);
  }
  if (disputed.size !== conflicts.length) throw Error("Unsupported conflict");
  for (const { left, right, claims: ids } of relationships) {
    const origins = ids.map(
      (id) => claims.find((c) => c.id === id)?.evidence.id,
    );
    if (
      left === right ||
      !origins.includes(left) ||
      !origins.includes(right) ||
      origins.some((id) => id !== left && id !== right)
    )
      throw Error("Invalid relationship evidence");
  }
}

export function readDraft({ draft: yaml, inputs }: ReviewInput) {
  const draft = parse("draft", yaml);
  if (
    inputs.length !== draft.captures.length ||
    (draft.revision === 1) !== (draft.previousDigest === undefined)
  )
    throw Error("Invalid draft context");
  const captures = inputs.map((i) => readCapture(i.capture, i.source));
  // One current revision per entry. Prior revisions stay in private history.
  const byId = new Map(captures.map((c) => [c.id, c]));
  function resolve(ref: CaptureRef): Capture {
    const c = byId.get(ref.id);
    if (!c || c.digest !== ref.digest || c.sourceId !== ref.sourceId)
      throw Error("Unknown capture revision");
    return c;
  }
  draft.captures.forEach(resolve);
  if (
    byId.size !== inputs.length ||
    new Set(draft.claims.map((c) => c.id)).size !== draft.claims.length
  )
    throw Error("Duplicate identity");
  for (const claim of draft.claims) {
    const { start, end, quote } = claim.evidence;
    const points = Array.from(resolve(claim.evidence).text);
    if (
      start >= end ||
      end > points.length ||
      points.slice(start, end).join("") !== quote
    )
      throw Error("Invalid evidence span");
    checkValue(claim);
  }
  checkReconciliation(draft);
  const digest = sha256(
    JSON.stringify([
      yaml,
      inputs.map(({ capture, source }) => [capture, source]),
    ]),
  );
  return { draft, captures, digest };
}

export function checkRevision(previous: ReviewInput, next: ReviewInput) {
  const before = readDraft(previous);
  const after = readDraft(next);
  if (
    after.draft.id !== before.draft.id ||
    after.draft.revision !== before.draft.revision + 1 ||
    after.draft.previousDigest !== before.digest
  )
    throw Error("Stale draft revision");
  return after;
}
