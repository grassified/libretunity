import { readCapture, sha256 } from "../domain/capture.ts";
import {
  readDraft,
  requiredFields,
  type ReviewInput,
} from "../domain/draft.ts";
import type { Draft, Extract } from "../domain/workflow.ts";
import { reconcile } from "../verification/rules.ts";
import { extractNotice } from "./notice.ts";

function checkCaptureCount(count: number) {
  if (count < 1 || count > 8) throw Error("Expected one to eight captures");
}

// The optional zone is explicit event context supplied by the caller.
// The capture locale, source metadata and numeric offset do not select it.
export const extract: (
  captures: Parameters<Extract>[0],
  zone?: string,
) => Draft = (captures, zone) => {
  checkCaptureCount(captures.length);

  const sorted = [...captures].sort((left, right) =>
    left.id.localeCompare(right.id, "en"),
  );
  const refs = sorted.map(({ id, sourceId, digest }) => ({
    id,
    sourceId,
    digest,
  }));
  const ids = refs.map(({ id }) => id);
  if (new Set(ids).size !== ids.length)
    throw Error("Duplicate capture identity");

  const notices = sorted.map((capture, index) =>
    extractNotice(capture, index, zone),
  );
  const claims = notices.flatMap((notice) => notice.claims);
  if (claims.length > 48) throw Error("Draft claim limit exceeded");
  const fields = new Set(claims.map(({ field }) => field));
  const uncertain = [
    ...new Set(notices.flatMap((notice) => [...notice.uncertain])),
  ];
  const diagnostics = new Set(notices.flatMap((n) => [...n.diagnostics]));
  const excluded = new Set(
    claims.flatMap((c) =>
      c.field === "/eligibility/excludedEducation" ? c.value : [],
    ),
  );
  if (
    claims.some(
      (c) =>
        c.field === "/eligibility/education" &&
        c.value.some((level) => excluded.has(level)),
    )
  )
    diagnostics.add("unsupported-rule");
  const missing = requiredFields.filter(
    (field) => !fields.has(field) && !uncertain.includes(field),
  );
  const team = claims.filter((claim) => claim.field === "/team/required");
  const notApplicable =
    team.length && team.every((claim) => claim.value === false)
      ? ["/team/min" as const]
      : [];

  return {
    version: 1,
    id: "draft-" + sha256(JSON.stringify(ids)).slice(0, 58),
    revision: 1,
    captures: refs,
    claims,
    missing,
    uncertain,
    notApplicable,
    review: "pending",
    diagnostics: [...diagnostics],
    ...reconcile(sorted, claims),
  };
};

// File-oriented entry point for the offline handoff to review.
export function extractDraft(inputs: ReviewInput["inputs"], zone?: string) {
  checkCaptureCount(inputs.length);
  const captures = inputs.map(({ capture, source }) =>
    readCapture(capture, source),
  );
  const draft = extract(captures, zone);
  return readDraft({ inputs, draft: JSON.stringify(draft) });
}
