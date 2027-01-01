# Manage community sources

## Available today

After [setup](setup.md) inspect this synthetic suggestion from the repository root. Use UTF-8 text only. URL is optional. Both the reference and permission statement are unverified.

```yaml intake
version: 1
locale: tr
url: https://example.org/news/robot
text: "Robotik atölyesi"
publicPermission: false
```

In a POSIX shell or Windows cmd this imports the [fixture](../../../fixtures/synthetic/intake.yaml), exports YAML and validates it again. From PowerShell run the line inside cmd.

```sh
node scripts/draft.ts < fixtures/synthetic/intake.yaml | node scripts/draft.ts
```

Run just the first command and save its output to a new restricted file outside the checkout to keep a draft. Substitute that file for the fixture to import again. Invalid input exits 1 with empty standard output. Keep the file out of publishing. There is no server, queue, automatic delivery or moderation.

Change one color at a time in the [theme](../../../config/libre.yaml), run `npm run verify` and inspect light and dark appearances. Restore the last working file on error. The [community fixture](../../../fixtures/synthetic/community.yaml) references a separate sample theme. Use the [theme exercise](../reference/design.md) to preview community branding. Community filters remain inactive.

## Planned registry operations

1. The global steward controls the shared list. A community has authority only in its own scope. It may combine permitted public catalogs with its own list. Private records and authority stay separate. Individuals can follow, hide or suggest sources and export or delete local preferences. None of these actions changes a registry.
2. Start from the [disabled source](../../../fixtures/synthetic/source.yaml). Choose scope and stable ID. Add type, adapter, language, selectors, transforms, cadence, zone and caps. Start `policy.mode` at `off`. Block duplicate IDs. When two IDs point to one address, review scope and ownership before merging.
3. Preserve identity on edits, retain the previous definition and exercise fixtures. Verify access, robots, terms, quotation, translation and redistribution rights separately. Only after authorization consider `manual` or `scheduled` with a schedule. The strictest cap wins. YAML grants no permission.
4. Disable on failure or uncertain rights to stop future acquisition. Recheck permission and fixtures before re-enabling. Find dependents before removal and keep historical source IDs. Disabling preserves past records. Lost rights require a separate withdrawal review. Revert faulty settings and preserve the last permitted catalog.

## Planned editorial review

Students can suggest notices, organizers their own events and communities a source definition. Treat all as untrusted. Independently verify organizer identity, authority and rights. Enforce [intake bounds](../reference/contracts.md). Reject attachments, limit repeats and require quotas and abuse checks per future provider.

Complete the private draft with source ID, URL, retrieval time, fields and evidence locators. Compare potential duplicates. Withhold disputed values. An authorized editor can reject with reasons, request correction or verify both languages and publication scope before approving that revision. Local approval does not permit shared distribution. Export only sanitized approved fields. Corrections require a new revision and approval. For withdrawal follow the [privacy process](../../../PRIVACY.md). Optional future providers must preserve this private intake boundary.
