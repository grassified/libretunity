# W1-B · Extract and reconcile

[Tasks](../how-to/team.md) · [Types](../../../src/domain/workflow.ts) · [Contracts](../reference/contracts.md) · [Examples](../../../fixtures/synthetic/w1/)

Tie each claim to its source passage and keep disagreements visible. Draft validation exists. Deterministic extraction and normalization are pending.

## Boundaries and first steps

Use `w1/extraction`, create `src/extraction/`, `src/verification/rules.ts` and `tests/extraction.test.ts`. Implement `Extract` and `Reconcile` against A’s `notice-a.yaml` and `notice-b.yaml`. Return `pending.yaml` semantics via `readDraft` for D. Use `rules.yaml` → `partial.yaml` for exclusions and uncertain age.

First extract evidence-backed claims from validated `Capture` inputs. Then flag conflicts and possible duplicates. Keep the private `Draft` pending. No unsupported inference, automatic approval or runtime AI.

## Acceptance criteria

Test exact Unicode spans, negation, missing fee versus free, recurring events, duplicate suggestions and both disputed days. Withhold the day until review. Changing evidence must require reapproval. No automatic merging, publication, matching or external inference.

These commands check existing boundaries only. Add a failing example and new implementation tests. Synthetic data only. No real publication. Include inputs, outputs, results, gaps and rollback in the PR using the [handoff checklist](../how-to/team.md).

```sh
node --test --test-isolation=none tests/w1-b.test.ts
npm run verify
```
