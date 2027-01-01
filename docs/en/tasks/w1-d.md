# W1-D · Verify and publish

[Tasks](../how-to/team.md) · [Types](../../../src/domain/workflow.ts) · [Contracts](../reference/contracts.md) · [Examples](../../../fixtures/synthetic/w1/)

Bind review to one revision and produce safe local output. First publication has an in-memory simulation. Durable operations and recovery remain unfinished. Continue existing work without starting a parallel copy.

## Boundaries and first steps

Use `w1/verification-publishing`. Own `src/domain/`, `schemas/`, `fixtures/synthetic/`, `src/io/`, verification gates including `src/verification/synthetic.ts`, `scripts/draft.ts`, `src/publishing/`, `src/pages/demo/catalog-v1.json.ts`, build, CI, security and integration tests. Connect B’s `pending.yaml` example to the trusted local review action. Compare the simulated `resolution.json` decision with `canonical.yaml` and C’s `discover.json`. Preserve the old reader.

First check identity, revision, digest and conflict resolution through `readDraft` and `syntheticReview`. Then produce versioned YAML and allowed JSON. Preserve the last valid output on failure. Exclude B’s `src/verification/rules.ts`. Coordinate shared changes with affected owners.

## Acceptance criteria

Test stale writes, corrections, withdrawal, replay, private markers, independent reading, failed builds and recovery. Keep decisions private. Never authorize from YAML or test vectors. Separate human authority and rights remain necessary for real publication. No live verification service or deployment.

These commands check existing boundaries only. Add a failing example and new implementation tests. Synthetic data only. No real publication. Include inputs, outputs, results, gaps and rollback in the PR using the [handoff checklist](../how-to/team.md).

```sh
node --test --test-isolation=none tests/w1-d.test.ts
npm run verify
```
