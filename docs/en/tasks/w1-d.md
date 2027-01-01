# W1-D · Verify and publish

[Tasks](../how-to/team.md) · [Types](../../../src/domain/workflow.ts) · [Contracts](../reference/contracts.md) · [Examples](../../../fixtures/synthetic/w1/)

Use the existing local simulation to bind review to a revision. Only synthetic workshop data is supported.

## Boundaries and first steps

Use `w1/verification-publishing`. Own `src/domain/`, `schemas/`, `fixtures/synthetic/`, `src/io/`, verification gates including `src/verification/synthetic.ts`, `scripts/draft.ts`, `src/publishing/`, `src/pages/demo/catalog-v1.json.ts`, build, CI, security and integration tests. Connect B’s `pending.yaml` example to the trusted local review action. Compare the simulated `resolution.json` decision with `canonical.yaml` and C’s `discover.json`. Preserve the old reader.

First check identity, revision, digest and conflict resolution through `readDraft` and `syntheticReview`. Then produce versioned YAML and allowed JSON. Preserve the last valid output on failure. Exclude B’s `src/verification/rules.ts`. Coordinate shared changes with affected owners.

## Acceptance criteria

Test stale writes, corrections, withdrawal, replay, private markers, independent reading, failed builds and recovery. Keep decisions private. Never authorize from YAML or test vectors. Separate human authority and rights remain necessary for real publication. No live verification service or deployment.

Run the boundary and persistence tests. Synthetic data only. No real publication. Include inputs, outputs, results, gaps and rollback in the PR using the [handoff checklist](../how-to/team.md).

```sh
node --test --test-isolation=none tests/w1-d.test.ts tests/editorial.test.ts
npm run verify
```

## Local exercise

Use the [trusted harness](../../../src/publishing/editorial.ts) in an empty restricted directory outside the checkout. Inspect the validated draft, sources and alternatives. In code call `editorial(root)`, then `approve(input, decision)` with an explicit choice and reason per conflict. Pass that receipt once to `publish(input, receipt)`. Keep the returned checkpoint separately. Never load a decision or checkpoint from submitted files. The [tests](../../../tests/editorial.test.ts) use fictional vectors only.

Reopen with `editorial(root, head)`. Corrections need the next draft revision, previous input digest and fresh review. Each edition retains its own YAML. Use `withdraw()` to commit an empty projection and close the series. Read only the current projection with `readEdition(root, head)`. Never serve the workspace. After interruption stop writers, quarantine abandoned stages and a confirmed stale lock, and verify against the retained checkpoint. If they disagree, stop. Never guess a checkpoint or restore withdrawn content.

For a local build set both `LIBRETUNITY_EDITION_ROOT` (absolute directory) and `LIBRETUNITY_EDITION_PIN` (`generation:hash` from the trusted checkpoint). Run `npm run build` and inspect `demo/discover-v1.json`. Without both settings present together, partial configuration fails and an entirely unset environment selects the independently pinned demo. Keep the selected edition fixed throughout the build. The legacy catalog stays separate. A failed build retains old output, so stop serving it before withdrawal and verify the rebuild. This exercise assumes trusted local code and storage. It cannot authenticate editors or prevent administrator rollback.

The [offline workshop](../../../src/publishing/workshop.ts) takes two manual entries and looks up `demo-source` in the trusted checkout. It assigns the extracted draft a stable demo ID. The [integration test](../../../tests/workflow.ts) runs in `npm run verify` and exercises simulated review, static pages, stale builds and withdrawal.
