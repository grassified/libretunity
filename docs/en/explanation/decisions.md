# Architecture decision record

[Flow](../../architecture.md) · [Contracts](../reference/contracts.md) · [Packages](../how-to/team.md)

## 001–003 and 005 · Accepted for the local foundation

1. **Static modular monolith.** One Astro build supports two languages without client scripting. File reads cross a [local boundary](../../../src/io/local.ts). Pages do not define domain rules. Verification consumes schema-checked data, publishing calls verification, discovery imports only the projection type. Source, storage and AI providers have no decision authority. Measure interaction needs before adding a framework.
2. **Durable records.** Eventually each sanitized human-approved record becomes versioned YAML under its stable ID. Stop writes on expected-revision mismatch. Indexes and HTML are disposable. Preserve Turkish I, ı, İ, i distinctions. If search p95 exceeds 100 ms or a compressed index exceeds 250 KiB, shard by locale and region before benchmarking SQLite. These are thresholds, not measurements.
3. **Human review.** A synthetic extraction experiment missed a negative restriction. In the future A bounds permitted inputs, B extracts claims with evidence locators and withholds conflicts, and an editor verifies them. Link duplicates reversibly. Separate mandatory rules from personal budget and interest preferences. Explain eligible, ineligible, needs verification and outside preferences. Never guarantee admission.
4. **005 implementation boundary.** Today only simulated approval feeds public field selection and localized static views. Local intake stays separate. A real flow requires independent authority, rights, verification and withdrawal procedures. Apply [operations](../how-to/operators.md) and [privacy](../../../PRIVACY.md).

## 004 · Proposal and deferred connections

For [portable hosting](../how-to/hosting.md) use repository → optional permitted schedule → validation → standalone static output. Host migration preserves application logic. Future communities should read only permitted public JSON of a recognized version at build time. Filter by source and category, deduplicate by ID and retain the last permitted snapshot on incompatible versions. A separate Eleventy build is proposed for UHRET. RSS needs stable IDs. iCalendar needs precise timing, zone, stable UID and revision sequence. Never manufacture a time from the day-only example. These connections remain unimplemented.

AI is optional and deferred. Start with rules and manual correction. Later benchmark across providers using only authorized non-personal public excerpts. Enforce zero spend, timeouts, quotas and bounded retries. Disable tool access. Validate structured responses and evidence, falling back to manual review. Models cannot decide eligibility or publication.

## 006 · Markdown first

[Starlight 0.43.4](https://registry.npmjs.org/@astrojs%2fstarlight/0.43.4) requires compatible Astro 7.2.10 and markdown-remark 7.3.0 series. A separate experiment built offline at root and subpath with Astro 7.5.5 and markdown-remark 7.4.0. It produced two pages per [locale](https://starlight.astro.build/guides/i18n/) plus a 404. [Pagefind](https://starlight.astro.build/guides/site-search/) indexed both languages. Its folder occupied about 736 KiB and total output 1.1 MiB on disk. Initial transfer was unmeasured. In one local Chromium subpath check per language, the first visible search result took 918 ms from input, including UI delay. This tiny fixture cannot predict production latency.

Generated navigation respected base but a `guide.md` link survived unchanged with no matching output. The default loader expects `src/content/docs/`. Lock entries grew from 403 to 583 dependencies. Defer integration. Keep these documents as the single source. In a future experiment validate rewritten links, assets and repository references. Test licensed local fonts and themes through [custom CSS](https://starlight.astro.build/guides/css-and-tailwind/). First Tab reached the skip link, Ctrl+K opened search and dark mode worked. Axe flagged a serious visible-label and accessible-name mismatch on both trial homepages. Resolve it and test language switching and screen readers before adoption.
