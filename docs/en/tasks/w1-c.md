# W1-C · Discover

[Tasks](../how-to/team.md) · [Types](../../../src/domain/workflow.ts) · [Contracts](../reference/contracts.md) · [Examples](../../../fixtures/synthetic/w1/)

Show students only shareable fields. The bilingual demo uses separate data. The new projection reader exists but the pages are not connected.

## Boundaries and first steps

Use `w1/discovery`. Own `src/pages/` except D’s JSON route, `src/ui/`, `src/discovery/`, `config/libre.yaml` and new `tests/discovery.test.ts`. Consume only D’s `discover.json` via `readDiscover` at build time. Use `index` for both locales. Present the workshop on February 14 with translated title, source, status and unknown deadline.

Wire `Discover` validation first, then test list and detail. D owns `src/pages/demo/catalog-v1.json.ts`. Preserve Bricolage Grotesque, Bursa artwork, appearance controls and responsive layout. Do not read raw sources or private drafts.

## Acceptance criteria

Test empty results, keyboard, 320 px, both themes and script-free list → detail → language. Preserve [Clear Voice](../reference/design.md). Keep drafts, submissions and evidence out of the client. No redesign or new filters in this slice.

These commands check existing boundaries only. Add a failing example and new implementation tests. Synthetic data only. No real publication. Include inputs, outputs, results, gaps and rollback in the PR using the [handoff checklist](../how-to/team.md).

```sh
node --test --test-isolation=none tests/w1-c.test.ts
npm run verify
```
