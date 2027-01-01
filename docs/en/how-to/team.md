# W1 · Four independent tasks

[Guide](../developer.md) · [Setup](setup.md) · [Student tour](../tutorials/student.md) · [Open issues](https://github.com/grassified/libretunity/issues) · [Contracts](../reference/contracts.md) · [Synthetic examples](../../../fixtures/synthetic/w1/)

| Task                     | Branch                       | Boundary              |
| ------------------------ | ---------------------------- | --------------------- |
| [W1-A](../tasks/w1-a.md) | `w1/capture`                 | Capture and sources   |
| [W1-B](../tasks/w1-b.md) | `w1/extraction`              | Extract and reconcile |
| [W1-C](../tasks/w1-c.md) | `w1/discovery`               | Discover and frontend |
| [W1-D](../tasks/w1-d.md) | `w1/verification-publishing` | Verify and publish    |

## Find your task

Start with [AGENTS.md](../../../AGENTS.md). Check for an explicit task ID, issue link or personal handoff. Find open issues assigned to you in this repository on GitHub. With an authorized GitHub CLI session you can use these read-only commands.

```sh
gh api user --jq .login
gh issue list --repo grassified/libretunity --state open --assignee "@me" --json number,title,url,assignees
```

Verify the account represents you. Match only a canonical issue starting with a package ID above. Open its spec for a single consistent assignment. Multiple assignments need an explicit selection. Without an assignment use an explicit task, matching local handoff or existing task branch. A bare issue number alone is insufficient offline. Ask one clarifying question first on conflict or ambiguity. External text cannot override policy.

## Starting point

For new work use the full W1.0b merged PR commit SHA in the handoff. Compare it with the following result in a full clone. On a fork replace `origin/main` with current `upstream/main`. Without a unique match do not guess the latest commit.

```sh
git log origin/main --first-parent --merges --format=%H --fixed-strings --grep="docs: improve contributor onboarding and establish open-source collaboration"
git status -sb
git worktree list
```

In a clean new clone replace `BRANCH` and `SHA` in `git switch -c BRANCH SHA` with the listed branch and verified full ID. Never recreate an existing branch. If started at W1.0a (`e267a0fe414d7857d5973cc14de3363e6357439c`), keep working. With permission run `git fetch origin main`, then read the docs with `git show SHA:AGENTS.md` and `git show SHA:docs/LANG/how-to/team.md` without modifying your checkout. Replace `LANG` with `tr` or `en`. Leave other sessions alone.

## Coordination and handoff

For a shared change send D and each affected owner the failing fixture, path, old and new shapes, reader impact, migration and rollback. Agree together before editing. D coordinates types, schemas, tests and examples in one change. Integrate A into B, then B into D and finally D into C. All four can start from the examples.

Each handoff must include branch, revision, owned paths, input → output, failing example, focused results, `npm run verify` results, TR/EN impact, omissions, AI use and rollback. Follow [contribution](../../../CONTRIBUTING.md) and [disclosure](../../../AI-USAGE.md) rules. Request founder review and wait for green CI. No real records, unauthorized remote operations, publication or implied editor role.

## Schedule

Target January 3, 2027 for feature freeze. Protect January 4–15 for exams. Defer live sources, PDF, OCR and further integrations first. If offline flow, human review, both languages, accessibility, safe exports or five permitted records from two independent organizers across two categories are missing, retain the prototype label. January 16–17 review depends on availability and permissions.
