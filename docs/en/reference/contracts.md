# v1 contracts

| Schema                                              | Synthetic input                                            | Boundary                                                        |
| --------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------- |
| [Source](../../../schemas/source-v1.json)           | [Definition](../../../fixtures/synthetic/source.yaml)      | Type and rights claims cannot start acquisition.                |
| [Intake](../../../schemas/intake-v1.json)           | [Text](../../../fixtures/synthetic/intake.yaml)            | 1–4000 characters, private. `publicPermission` is an assertion. |
| [Opportunity](../../../schemas/opportunity-v1.json) | [Workshop](../../../fixtures/synthetic/demo-robotics.yaml) | Record, evidence and history.                                   |
| [Community](../../../schemas/community-v1.json)     | [Example](../../../fixtures/synthetic/community.yaml)      | Locales, theme, filters and preferences.                        |
| [Theme](../../../schemas/theme-v1.json)             | [Ink](../../../fixtures/synthetic/theme.yaml)              | Color and dimension bounds.                                     |

The [reader](../../../src/domain/contracts.ts) limits input to 64 KiB UTF-8, one YAML 1.2 document, 2000 visits and at most 12 ancestor collections. Reject aliases, anchors, explicit tags, duplicate keys, blank strings and bidirectional controls. Local JSON Schema 2020-12, closed objects, format checking, no coercion. Only domain-shaped HTTPS references. This check establishes neither network safety nor rights. Zone names must be recognized by Intl. Timestamps require T, seconds, at most three fractional digits and an explicit offset or Z. Leap seconds and unknown offsets are rejected.

Use unsigned decimal integers without leading zeros. The demo accepts only the translated `robotics` category and refuses policy `terms` and `checkedAt` assertions.

## Build profile

The [verifier](../../../src/verification/demo.ts) accepts only `demo-source`, disabled HTML, unresolved rights, pending robots and the fixed example URL. The legacy publisher reads only `demo-robotics`. IDs must be unique with a `demo-` prefix. Consecutive history starts at 1 with creation, optional edits and one final approval in nondecreasing time. Revision and final approval timestamp must match. Match URL and source. One human evidence item retrieved no later than review needs a locator and exactly the pointers for original copy, organizer, categories, start, team, official link and status. These rules cannot authenticate a human.

Require a Turkish original title, one English translation, scheduled status, unzoned day, explicit `false` for `team.required` and only `/team/min` inapplicable. Other optional facts, descriptions, organizer URL, related history, evidence spans and digests are outside scope. Omit unknown facts. Missing fees do not mean free and missing rules do not imply unrestricted eligibility. Withhold disputed values and link alternatives to evidence. This profile refuses conflicted records.

`demo/catalog-v1.json` contains `version`, `synthetic` and `items`. Each item selects only ID, revision, two titles, day, team requirement, inapplicable fields, source ID and URL, simulated review state and time. HTML also uses the verified organizer name and category IDs. These stay outside the v1 JSON projection. Real readers must reject synthetic data. Format the day in UTC without inventing a time. Sort by day, localized title and ID.

## Extension boundary

Add full validation as a separate function after parsing and before field selection. Preserve month, day and instant precision. Check zone against offset, date order, currency and minor units, age and team bounds, overlapping pointers, IDs, evidence references and locales. Similarity suggests a merge. Preserve reversible links and the previous revision. Corrections require renewed approval. Version schemas separately from projections. For migrations back up, dry-run and compare counts, fields, IDs and provenance, then test old readers and rollback. Only the optional theme logo pattern gained an additive SVG extension. Switch obsolete mark paths to `assets/voice-nav-light.svg` or omit the logo. Older readers must omit the new logo or restore their previous theme. The build still rejects any unreviewed asset. See [design](design.md). Quarantine inputs that fail the narrower reader for review.

## W1.0 · Offline interchange

[Types](../../../src/domain/workflow.ts) replace unused sketch signatures. Existing five schema families, the CLI and the demo JSON stay at v1. There are no stored drafts to migrate. New callers pass bytes and source context to `Acquire` and a capture list to `Extract`. [Examples](../../../fixtures/synthetic/w1/) are hand-authored expectations. No adapter, extractor, reviewer identity service or new route is running. `parse` checks structure only. Use the following boundaries for meaning.

### A → B

[readCapture](../../../src/domain/capture.ts) checks [capture v1](../../../schemas/capture-v1.json) against a supplied source snapshot and the same HTTPS origin. A selects a known snapshot within one registry scope. Never mix scopes or accept a submitter’s registry as authority. Keep the stable source ID on edits, retain historical snapshots on disable or removal and separate permitted catalog combinations from local preferences. See [operations](../how-to/operators.md). Neither assertion grants rights. Manual intent and offline RSS are distinct. The latter needs an RSS source. Store only plain text. No fetch, XML processing, redirect, DNS or SSRF assurance.

The ID is lowercase SHA-256 of UTF-8 `JSON.stringify([sourceId,sourceType,entryId===undefined?"url":"entry",entryId??url])`. Use stable entry IDs up to 128 ASCII characters and distinct URLs when they are absent. The digest is lowercase SHA-256 of the exact decoded `text` encoded as UTF-8, including spaces and line endings, without trimming or Unicode normalization. This preserves evidence coordinates independently of YAML spelling. Limit each document to 64 KiB and text to 4000 Unicode code points. Equal ID and digest means repeat, changed digest under the same ID means revision. Different IDs stay distinct. Never infer event or deadline from `published` or `retrieved`.

### B → D

[readDraft](../../../src/domain/draft.ts) validates [draft v1](../../../schemas/draft-v1.json) against one to eight current captures. Keep earlier revisions privately. Each of at most 48 unverified claims names a canonical field, normalized value, method and exact quote of at most 1024 code points. Coordinates are zero-based Unicode scalar indices `[start,end)` in the decoded text. An emoji counts once, a combining mark separately. Match source ID, capture ID and digest. Matching a span cannot establish the truth of a rule or translation. Preserve month, day and instant precision. Instants require a matching zone and offset.

Omit unknown optional fields. List absent critical fields in `missing` and unreliable ones in `uncertain`. Keep explicit false as a value and list inapplicable paths in `notApplicable`. Different values for one field require every claim ID in an unresolved conflict. Relationship suggestions cite both notices. Never merge by title, time or input order. A reviewer separately selects one competing claim per conflict with a reason. Keep alternatives and decisions private. For corrections increment the revision and bind `previousDigest` to the prior context with `checkRevision`.

A date with both clear and ambiguous evidence keeps its claims and its field in `uncertain` with `ambiguous-date`. Overlapping education permissions and exclusions retain both claims with `unsupported-rule`. Both cases block simulated approval.

### Review and C

[syntheticReview](../../../src/verification/synthetic.ts) is a trusted local test call. Its input digest is lowercase SHA-256 over UTF-8 `JSON.stringify([draft,inputs.map(({capture,source})=>[capture,source])])` using exact document strings in order. Even reformatting requires review. Keep the decision separate. Never turn a file into an approval call. Require the matching ID, revision, digest, explicit same-event confirmation, simulated rights and one complete supporting notice. The in-memory receipt works once in its own session. Rejection, withdrawal or supersession closes the gate. This call alone has no durable state or real authority. Keep real inputs, reviewer data and logs outside Git and the build.

The approved subset maps directly to opportunity v1 with Turkish original, supplied English translation, one day, scheduled status, no team and inapplicable minimum. Other facts stay private and block this limited simulation. No descriptions in this profile. A future extension must review each language together. [readDiscover](../../../src/domain/discover.ts) checks the separate [Discover v1](../../../schemas/discover-v1.json) JSON example at build time. Shared facts occur once, titles use locale keys and the UI translates category IDs. `unknown` marks absent deadline, fee, eligibility and location. Only source ID, fixed URL and review summary accompany the facts. Reader validation grants no publication permission. The existing demo route pins both original YAML inputs. Review any pin change independently. Roll back code, fixtures and schemas together.
