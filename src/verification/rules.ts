import { isDeepStrictEqual } from "node:util";
import type {
  Claim,
  Field,
  Reconcile,
  Relationship,
} from "../domain/workflow.ts";

export const annualTitleLabel = "Yıllık etkinlik:";

export const reconcile: Reconcile = (captures, claims) => {
  const fields = new Map<Field, Claim[]>();
  for (const claim of claims) {
    const group = fields.get(claim.field) ?? [];
    group.push(claim);
    fields.set(claim.field, group);
  }
  const conflicts = [];
  for (const [field, group] of fields) {
    const first = group[0]!;
    if (group.some((claim) => !isDeepStrictEqual(claim.value, first.value))) {
      conflicts.push({
        field,
        claims: group.map(({ id }) => id),
        state: "unresolved" as const,
      });
    }
  }

  const byCapture = <T extends Claim>(group: readonly T[], id: string) =>
    group.filter((claim) => claim.evidence.id === id);
  const titles = claims.filter((claim) => claim.field === "/original/title");
  const starts = claims.filter((claim) => claim.field === "/start");
  const relationships: Relationship[] = [];
  for (const [index, left] of captures.entries()) {
    for (const right of captures.slice(index + 1)) {
      const leftTitles = byCapture(titles, left.id);
      const rightTitles = byCapture(titles, right.id);
      const [leftTitle] = leftTitles;
      const [rightTitle] = rightTitles;
      if (
        leftTitles.length !== 1 ||
        rightTitles.length !== 1 ||
        !leftTitle ||
        !rightTitle ||
        leftTitle.value.normalize("NFC") !== rightTitle.value.normalize("NFC")
      )
        continue;

      const leftStarts = byCapture(starts, left.id);
      const rightStarts = byCapture(starts, right.id);
      const [leftStart] = leftStarts;
      const [rightStart] = rightStarts;
      const recurring =
        leftTitle.evidence.quote.startsWith(annualTitleLabel) &&
        rightTitle.evidence.quote.startsWith(annualTitleLabel) &&
        leftStarts.length === 1 &&
        rightStarts.length === 1 &&
        leftStart &&
        rightStart &&
        leftStart.value.value.slice(0, 4) !==
          rightStart.value.value.slice(0, 4);
      relationships.push({
        left: left.id,
        right: right.id,
        kind: recurring ? "recurring" : "possible-duplicate",
        claims: recurring
          ? [leftTitle.id, rightTitle.id, leftStart.id, rightStart.id]
          : [leftTitle.id, rightTitle.id],
      });
    }
  }
  return { conflicts, relationships };
};
