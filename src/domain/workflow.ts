// Private v1 interchange. Only the separately validated Discover object goes to C.
export type Capture = {
  version: 1;
  id: string;
  sourceId: string;
  sourceType: "manual" | "rss-fixture";
  entryId?: string;
  url: string;
  retrieved: string;
  published?: string;
  locale?: string;
  mediaType: "text/plain";
  text: string;
  digest: string;
  provenance: "intentional" | "offline-fixture";
  assertions: { acquisition: boolean; publicPermission: boolean };
  diagnostics: ("missing-locale" | "missing-publication")[];
};
export type CaptureRef = Pick<Capture, "id" | "sourceId" | "digest">;
export type Evidence = CaptureRef & {
  start: number;
  end: number;
  quote: string;
};
export type EventDate =
  | { precision: "month"; value: string }
  | { precision: "day"; value: string; zone?: string }
  | { precision: "instant"; value: string; zone: string };

// Paths address existing opportunity-v1 fields. No second public record.
type Facts = {
  "/original/title": string;
  "/translations/0/title": string;
  "/organizer/name": string;
  "/categories": string[];
  "/start": EventDate;
  "/end": EventDate;
  "/deadline": EventDate;
  "/location": { country: string; areas?: string[] };
  "/venue": string;
  "/format": "online" | "onsite" | "hybrid";
  "/eligibility/education": string[];
  "/eligibility/excludedEducation": string[];
  "/eligibility/minAge": number;
  "/eligibility/maxAge": number;
  "/team/required": boolean;
  "/team/min": number;
  "/team/max": number;
  "/fee": {
    free: boolean;
    minor?: number;
    currency?: string;
    conditions?: string;
  };
  "/official": string;
  "/registration": string;
  "/status": "scheduled" | "cancelled" | "postponed" | "expired";
};
export type Field = keyof Facts;
export type Claim = {
  id: string;
  evidence: Evidence;
  method: "rule" | "human" | "markup";
  verification: "unverified";
} & { [F in Field]: { field: F; value: Facts[F] } }[Field];

export type Conflict = { field: Field; claims: string[]; state: "unresolved" };
export type Relationship = {
  left: string;
  right: string;
  kind:
    | "possible-duplicate"
    | "recurring"
    | "correction"
    | "postponement"
    | "cancellation";
  claims: string[];
};
export type Reconciliation = {
  relationships: Relationship[];
  conflicts: Conflict[];
};
export type Draft = {
  version: 1;
  id: string;
  revision: number;
  previousDigest?: string;
  captures: CaptureRef[];
  claims: Claim[];
  missing: Field[];
  uncertain: Field[];
  notApplicable: Field[];
  review: "pending";
  diagnostics: ("ambiguous-age" | "ambiguous-date" | "unsupported-rule")[];
} & Reconciliation;

export type Acquire = (input: {
  bytes: Uint8Array;
  sourceYaml: string;
  sourceType: Capture["sourceType"];
  retrieved: string;
  published?: string;
  entryId?: string;
}) => readonly Capture[];
export type Extract = (captures: readonly Capture[]) => Draft;
export type Reconcile = (
  captures: readonly Capture[],
  claims: readonly Claim[],
) => Reconciliation;

export type Discover = {
  version: 1;
  synthetic: true;
  items: {
    id: string;
    revision: number;
    title: { tr: string; en: string };
    day: string;
    organizer: string;
    categories: string[];
    status: "scheduled";
    teamRequired: false;
    notApplicable: string[];
    unknown: string[];
    source: { id: string; url: string };
    review: { state: "approved"; at: string };
  }[];
};
