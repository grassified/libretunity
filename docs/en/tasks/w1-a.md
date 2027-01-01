# W1-A · Capture

[Tasks](../how-to/team.md) · [Types](../../../src/domain/workflow.ts) · [Contracts](../reference/contracts.md) · [Examples](../../../fixtures/synthetic/w1/)

Turn deliberately supplied text into private records that can be checked later. The reader and examples exist. The acquisition adapter is missing.

## Boundaries and first steps

Use `w1/capture`, create `src/acquisition/` and `tests/acquisition.test.ts`. Implement `Acquire` with D’s disabled [source](../../../fixtures/synthetic/source.yaml) and the capture contract shared with B. Start with `intake-a.yaml` and `intake-b.yaml` bytes. Inject the corresponding entry ID and timestamps from `notice-a.yaml` and `notice-b.yaml`. Compare validated records with these expected outputs via `readCapture`.

Check the closed registry and source origin first. Never trim text. Treat identical ID and digest as a repeat and a changed digest as a revision. Pass validated `Capture` records to B.

## Acceptance criteria

Accept deliberate UTF-8 input only. Reject unknown sources, missing references, empty or invalid bytes, more than 64 KiB or 4000 code points. Test repeated and revised entries. No submitted paths, URL fetching, inferred deadlines, approval or eligibility. Drop optional offline RSS first. If retained, reject DTDs, external entities and remote references.

These commands check existing boundaries only. Add a failing example and new implementation tests. Synthetic data only. No real publication. Include inputs, outputs, results, gaps and rollback in the PR using the [handoff checklist](../how-to/team.md).

```sh
node --test --test-isolation=none tests/w1-a.test.ts
npm run verify
```
