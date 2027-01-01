import { stringify } from "yaml";
import {
  parse,
  type Claim,
  type Discover,
  type Field,
} from "../domain/contracts.ts";
import {
  readDraft,
  requiredFields,
  type ReviewInput,
} from "../domain/draft.ts";
import { readDiscover } from "../domain/discover.ts";
import { verifyDemo } from "./demo.ts";

export type Resolution = { field: Field; chosenClaim: string; reason: string };
export type SyntheticDecision = {
  reviewer: "synthetic-editor";
  rights: "simulation-only";
  id: string;
  revision: number;
  digest: string;
  at: string;
  sameEvent: boolean;
  resolutions: readonly Resolution[];
};
export type ReviewState =
  "pending" | "approved" | "rejected" | "superseded" | "withdrawn";

type Prior = { yaml: string; digest: string };
// Keep the full dispute and reviewer reasons in the private context.
function materialize(
  input: ReviewInput,
  decision: SyntheticDecision,
  prior?: Prior,
) {
  const { draft, captures, digest } = readDraft(input);
  const previous = prior && parse("opportunity", prior.yaml);
  if (prior) verifyDemo(input.inputs[0]!.source, [prior.yaml]);
  if (
    decision.reviewer !== "synthetic-editor" ||
    decision.rights !== "simulation-only" ||
    decision.digest !== digest ||
    decision.id !== draft.id ||
    decision.revision !== draft.revision ||
    draft.revision !== (previous?.revision ?? 1) ||
    draft.previousDigest !== prior?.digest ||
    (previous &&
      (previous.id !== draft.id ||
        Date.parse(previous.review.at!) > Date.parse(decision.at))) ||
    draft.diagnostics.length ||
    decision.sameEvent !== true ||
    (captures.length > 1 &&
      (captures.length !== 2 ||
        draft.relationships.length !== 1 ||
        draft.conflicts.some((c) => c.field === "/original/title"))) ||
    draft.relationships.some((r) => r.kind !== "possible-duplicate") ||
    draft.missing.length ||
    draft.uncertain.length ||
    draft.notApplicable.length !== 1 ||
    draft.notApplicable[0] !== "/team/min" ||
    draft.claims.some((c) => !requiredFields.includes(c.field)) ||
    captures.some((c) => Date.parse(c.retrieved) > Date.parse(decision.at))
  )
    throw Error("Unsupported synthetic approval");
  for (const { source } of input.inputs) verifyDemo(source, []);

  if (decision.resolutions.length !== draft.conflicts.length)
    throw Error("Unresolved conflict");
  const chosen = new Map<Field, string>();
  for (const conflict of draft.conflicts) {
    const resolution = decision.resolutions.find(
      (r) => r.field === conflict.field,
    );
    if (
      !resolution ||
      !conflict.claims.includes(resolution.chosenClaim) ||
      !resolution.reason.trim() ||
      resolution.reason.length > 256
    )
      throw Error("Invalid resolution");
    chosen.set(conflict.field, resolution.chosenClaim);
  }
  // The canonical demo profile supports one proof. Never attribute facts
  // gathered from several entries to a single one.
  const selected = draft.claims.filter(
    (c) => !chosen.has(c.field) || chosen.get(c.field) === c.id,
  );
  const proof = captures.filter((c) =>
    requiredFields.every((f) =>
      selected.some((s) => s.field === f && s.evidence.id === c.id),
    ),
  );
  if (proof.length !== 1)
    throw Error("Expected one complete supporting notice");
  const capture = proof[0]!;
  function value<F extends Field>(field: F) {
    const claim = selected.find(
      (c): c is Extract<Claim, { field: F }> =>
        c.field === field && c.evidence.id === capture.id,
    );
    if (!claim) throw Error("Missing mandatory evidence");
    // Only verbatim copy, links and ISO days are allowed in this simulation.
    // Arbitrary normalized prose could smuggle a private note into the list.
    const fact: Claim = claim;
    if (
      (typeof fact.value === "string" &&
        field !== "/status" &&
        fact.value !== fact.evidence.quote) ||
      (fact.field === "/start" && fact.value.value !== fact.evidence.quote)
    )
      throw Error("Unsupported public evidence");
    return claim.value;
  }
  const at = decision.at;
  // The v1 snapshot records edits and one final approval. Earlier
  // approvals stay intact in their separate immutable YAML editions.
  const history = previous
    ? [
        ...previous.history.slice(0, -1),
        { revision: draft.revision, at, action: "edit" },
      ]
    : [{ revision: 1, at: capture.retrieved, action: "create" }];
  const revision = draft.revision + 1;
  const yaml = stringify({
    version: 1,
    id: draft.id,
    revision,
    original: { locale: "tr", title: value("/original/title") },
    translations: [{ locale: "en", title: value("/translations/0/title") }],
    organizer: { name: value("/organizer/name") },
    categories: value("/categories"),
    start: value("/start"),
    team: { required: value("/team/required") },
    official: value("/official"),
    status: value("/status"),
    review: { state: "approved", at },
    notApplicable: ["/team/min"],
    evidence: [
      {
        id: "ev-workshop",
        source: capture.sourceId,
        url: capture.url,
        retrieved: capture.retrieved,
        fields: [
          "/original",
          "/organizer",
          "/categories",
          "/start",
          "/team",
          "/official",
          "/status",
        ],
        locator: "Synthetic workshop notice",
        basis: "human",
      },
    ],
    history: [...history, { revision, at, action: "approve" }],
  });
  return { yaml, catalog: projectWorkshop(input.inputs[0]!.source, yaml) };
}

// Shape validation alone grants no authority. Callers bind the bytes first.
export function projectWorkshop(source: string, yaml: string) {
  const item = verifyDemo(source, [yaml])[0]!;
  if (/private-sentinel/i.test(yaml)) throw Error("Özel veri / Private marker");
  const catalog: Discover = {
    version: 1,
    synthetic: true,
    items: [
      {
        id: item.id,
        revision: item.revision,
        title: item.title,
        day: item.day,
        organizer: item.organizer,
        categories: item.categories,
        status: "scheduled",
        teamRequired: false,
        notApplicable: item.notApplicable,
        unknown: ["/deadline", "/fee", "/eligibility", "/location"],
        source: item.source,
        review: { state: "approved", at: item.review.at },
      },
    ],
  };
  return readDiscover(JSON.stringify(catalog));
}

// Trusted test harness only. Never expose approve to a file importer.
// A receipt is local object identity, never a deserializable permission.
export function syntheticReview(prior?: Prior) {
  let state: ReviewState = "pending";
  let receipt: object | undefined;
  let approved: ReturnType<typeof materialize> | undefined;
  let digest: string;
  return {
    get state() {
      return state;
    },
    approve(input: ReviewInput, decision: SyntheticDecision) {
      if (state !== "pending") throw Error("Review closed");
      approved = materialize(input, decision, prior);
      digest = decision.digest;
      state = "approved";
      receipt = Object.freeze({ digest });
      return receipt;
    },
    close(next: "rejected" | "superseded" | "withdrawn") {
      if (
        (state === "pending" && next === "rejected") ||
        (state === "approved" &&
          (next === "superseded" || next === "withdrawn"))
      ) {
        approved = undefined;
        receipt = undefined;
        state = next;
      } else throw Error("Invalid review transition");
    },
    publish(input: ReviewInput, token: unknown) {
      if (state !== "approved" || !approved || !receipt || token !== receipt)
        throw Error("No local approval");
      if (readDraft(input).digest !== digest) throw Error("Stale approval");
      const result = approved;
      approved = undefined;
      receipt = undefined;
      return result;
    },
  };
}
