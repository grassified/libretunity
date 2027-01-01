# Developer guide

[Documentation index](README.md) · [Student tour](tutorials/student.md) · [Architecture](explanation/decisions.md) · [Commands](reference/toolchain.md) · [Türkçe](../tr/developer.md)

If two notices give different dates, which can a student trust? Libretunity shows the source and what is still unknown. Today the local app shows one fictional workshop. In the W1 examples two notices disagree on the day. The goal is to preserve both claims until a person reviews them. End-to-end processing is unfinished. No AI or specific editor is required.

## Set up and run

For a new checkout with access, run the following. External contributors should use the fork instructions in [Contributing](../../CONTRIBUTING.md) first. Preserve existing work. Follow [setup](how-to/setup.md) to select Node.js 24.24.0 and npm 11.21.3.

```sh
git clone https://github.com/grassified/libretunity.git
cd libretunity
node -v
npm -v
npm ci
npm run dev
```

Open the printed local address. Choose a language, search for robot, open the detail and switch language. Expect the same record. Stop with Ctrl+C. Tested on Linux x64. Windows and macOS instructions have no native test here.

## Repository structure

- [Schemas](../../schemas/) check shape and [domain code](../../src/domain/) checks meaning. [Synthetic inputs](../../fixtures/synthetic/) and [tests](../../tests/) show expected behavior. Agree shared changes with D and affected owners first.
- [Today's flow](../architecture.md) checks local YAML. The [publisher](../../src/publishing/demo.ts) selects fields. [Pages](../../src/pages/) and [UI](../../src/ui/) present them in two languages. Leave generated `dist/` alone.
- In the [W1 plan](how-to/team.md), A captures text, B drafts claims with evidence, D checks a human decision and selects shareable fields, and C presents them. Edit only the paths in your task specification.

## From first contribution to review

1. Read the [contribution rules](../../CONTRIBUTING.md) and [agent instructions](../../AGENTS.md). Find your [assigned task](how-to/team.md). Compare its example with the [contract](reference/contracts.md). Start the task branch from the approved checkpoint.
2. Run the focused test from your spec. The first command below is an example for A. Show one missing behavior with a synthetic test, fix it and run your new test too. The last two commands apply to every package.

```sh
node --test --test-isolation=none tests/w1-a.test.ts
npm run verify
git status --short
```

3. For version errors check which tools are on your path. For broken links compare case and targets in both languages. Isolate the first failing test. For a build lock follow [recovery](how-to/hosting.md). Respect [security](../../SECURITY.md) and [privacy](../../PRIVACY.md).
4. Review the whole diff. Return to [Contributing](../../CONTRIBUTING.md) to open a pull request (PR) when authorized.
