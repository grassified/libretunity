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

The [verifier](../../../src/verification/demo.ts) accepts only `demo-source`, disabled HTML, unresolved rights, pending robots and the fixed example URL. The publisher reads only `demo-robotics`. IDs must be unique with a `demo-` prefix. Consecutive history starts at 1 with creation, optional edits and one final approval in nondecreasing time. Revision and final approval timestamp must match. Match URL and source. One human evidence item retrieved no later than review needs a locator and exactly the pointers for original copy, organizer, categories, start, team, official link and status. These rules cannot authenticate a human.

Require a Turkish original title, one English translation, scheduled status, unzoned day, explicit `false` for `team.required` and only `/team/min` inapplicable. Other optional facts, descriptions, organizer URL, related history, evidence spans and digests are outside scope. Omit unknown facts. Missing fees do not mean free and missing rules do not imply unrestricted eligibility. Withhold disputed values and link alternatives to evidence. This profile refuses conflicted records.

`demo/catalog-v1.json` contains `version`, `synthetic` and `items`. Each item selects only ID, revision, two titles, day, team requirement, inapplicable fields, source ID and URL, simulated review state and time. HTML also uses the verified organizer name and category IDs. These stay outside the v1 JSON projection. Real readers must reject synthetic data. Format the day in UTC without inventing a time. Sort by day, localized title and ID.

## Extension boundary

Add full validation as a separate function after parsing and before field selection. Preserve month, day and instant precision. Check zone against offset, date order, currency and minor units, age and team bounds, overlapping pointers, IDs, evidence references and locales. Similarity suggests a merge. Preserve reversible links and the previous revision. Corrections require renewed approval. Version schemas separately from projections. For migrations back up, dry-run and compare counts, fields, IDs and provenance, then test old readers and rollback. Only the optional theme logo pattern gained an additive SVG extension. Switch obsolete mark paths to `assets/voice-nav-light.svg` or omit the logo. Older readers must omit the new logo or restore their previous theme. The build still rejects any unreviewed asset. See [design](design.md). Quarantine inputs that fail the narrower reader for review.
