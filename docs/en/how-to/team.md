# W1 · Four independent tasks

Complete [setup](setup.md) and the [student tour](../tutorials/student.md). Confirm scope and availability privately. Start each short branch from the approved W1.0 checkpoint after separate authorization. [Contracts](../reference/contracts.md) and [synthetic examples](../../../fixtures/synthetic/w1/) are shared. The focused commands below run boundary tests today. The remaining acceptance steps describe future work.

For a shared change send D and each affected owner the failing fixture, path, old and new shapes, reader impact, migration and rollback. Agree together before editing. D coordinates types, schemas, tests and examples in one change. Integrate A into B, then B into D and finally D into C. All four can start from the examples.

Each handoff must include branch, revision, owned paths, input → output, failing example, focused results, `npm run verify` results, TR/EN impact, omissions, AI use and rollback. Follow [contribution](../../../CONTRIBUTING.md) and [disclosure](../../../AI-USAGE.md) rules. Require independent review and green CI. No real records, remote operations, publication or implied editor role.

In a full clone, resolve the common starting commit below. Require exactly one SHA and verify it against the merged W1.0 PR. Create your assigned branch at that SHA, even if main has advanced.

```sh
git log origin/main --first-parent --merges --format=%H --fixed-strings --grep="feat: establish W1 shared data contracts"
```

## W1-A · Capture

Use `w1/capture`, create `src/acquisition/` and `tests/acquisition.test.ts`. Run `node --test --test-isolation=none tests/w1-a.test.ts`. Implement `Acquire` with D’s disabled [source](../../../fixtures/synthetic/source.yaml) and B’s capture contract. Start with `intake-a.yaml` and `intake-b.yaml` bytes. Inject the corresponding entry ID and timestamps from `notice-a.yaml` and `notice-b.yaml`. Compare validated records with these expected outputs via `readCapture`.

Accept deliberate UTF-8 input only. Reject unknown sources, missing references, empty or invalid bytes, more than 64 KiB or 4000 code points. Test repeated and revised entries. No submitted paths, URL fetching, inferred deadlines, approval or eligibility. Drop optional offline RSS first. If retained, reject DTDs, external entities and remote references.

## W1-B · Extract and reconcile

Use `w1/extraction`, create `src/extraction/`, `src/verification/rules.ts` and `tests/extraction.test.ts`. Run `node --test --test-isolation=none tests/w1-b.test.ts`. Implement `Extract` and `Reconcile` against A’s two notice examples. Return `pending.yaml` semantics via `readDraft` for D. Use `rules.yaml` → `partial.yaml` for exclusions and uncertain age.

Test exact Unicode spans, negation, missing fee versus free, recurring events, duplicate suggestions and both disputed days. Withhold the day until review. Changing evidence must require reapproval. No automatic merging, publication, matching or external inference.

## W1-C · Discover

Use `w1/discovery`. Own `src/pages/` except D’s JSON route, `src/ui/`, `src/discovery/`, `config/libre.yaml` and new `tests/discovery.test.ts`. Run `node --test --test-isolation=none tests/w1-c.test.ts`. Consume only D’s `discover.json` via `readDiscover` at build time. Use `index` for both locales. Present the workshop on February 14 with translated title, source, status and unknown deadline.

Test empty results, keyboard, 320 px, both themes and script-free list → detail → language. Preserve [Clear Voice](../reference/design.md). Keep drafts, submissions and evidence out of the client. No redesign or new filters in this slice.

## W1-D · Verify and publish

Use `w1/verification-publishing`. Own `src/domain/`, `schemas/`, `fixtures/synthetic/`, `src/io/`, verification gates including `src/verification/synthetic.ts`, `scripts/draft.ts`, `src/publishing/`, `src/pages/demo/catalog-v1.json.ts`, build, CI, security and integration tests. Run `node --test --test-isolation=none tests/w1-d.test.ts`. Connect B’s pending example to the trusted local review action. Compare the simulated `resolution.json` decision with `canonical.yaml` and C’s `discover.json`. Preserve the old reader.

Test stale writes, corrections, withdrawal, replay, private markers, independent reading, failed builds and recovery. Keep decisions private. Never authorize from YAML or test vectors. Separate human authority and rights remain necessary for real publication. No live verification service or deployment.

## Schedule

Target January 3, 2027 for feature freeze. Protect January 4–15 for exams. Defer live sources, PDF, OCR and further integrations first. If offline flow, human review, both languages, accessibility, safe exports or five permitted records from two independent organizers across two categories are missing, retain the prototype label. January 16–17 review depends on availability and permissions.
