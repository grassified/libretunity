import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import {
  readdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse } from "../src/domain/contracts.ts";
import { readDraft } from "../src/domain/draft.ts";
import { editorial, readEdition } from "../src/publishing/editorial.ts";
import { prepareWorkshop } from "../src/publishing/workshop.ts";
import { sample } from "./w1-fixtures.ts";

function snapshot() {
  return readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name))
    .sort()
    .map((path) => [path, readFileSync(path)]);
}

export function workflow(
  build: (root: string, head: Parameters<typeof readEdition>[1]) => void,
) {
  const root = mkdtempSync(join(tmpdir(), "w1-"));
  try {
    const prepare = (day: string) =>
      prepareWorkshop(
        "demo-source",
        ["a", "b"].map((key, i) => ({
          entryId: "notice-" + key,
          retrieved: i ? "2026-12-29T09:15:00Z" : "2026-12-29T09:00:00Z",
          bytes: Buffer.from(
            sample("intake-" + key + ".yaml").replace("2027-02-15", day),
          ),
        })),
      );
    const input = prepare("2027-02-15");
    const { draft, digest } = readDraft(input);
    assert.equal(draft.review, "pending");
    assert.ok(draft.claims.every((c) => c.verification === "unverified"));
    const days = draft.claims.filter((c) => c.field === "/start");
    assert.deepEqual(
      days.map((c) => c.evidence.quote),
      ["2027-02-14", "2027-02-15"],
    );
    assert.deepEqual(draft.conflicts, [
      { field: "/start", claims: days.map((c) => c.id), state: "unresolved" },
    ]);
    const choice = {
      reviewer: "synthetic-editor",
      rights: "simulation-only",
      id: draft.id,
      revision: draft.revision,
      digest,
      at: "2026-12-29T10:00:00Z",
      sameEvent: true,
      resolutions: [
        {
          field: "/start",
          chosenClaim: days[0]!.id,
          reason: "Simulated editor selects the February 14 notice.",
        },
      ],
    } as const;
    const rejected = editorial(root);
    rejected.close("rejected");
    assert.throws(() => rejected.approve(input, choice), /Review closed/);
    assert.throws(() => rejected.publish(input, choice), /No local approval/);
    const editor = editorial(root);
    assert.throws(
      () => editor.approve(input, { ...choice, resolutions: [] }),
      /Unresolved conflict/,
    );
    const token = editor.approve(input, choice);
    assert.throws(
      () => editor.publish(prepare("2027-02-16"), token),
      /Stale approval/,
    );
    const head = editor.publish(input, token);
    const yaml = parse(
      "opportunity",
      readFileSync(join(root, "v1/canonical.yaml"), "utf8"),
    );
    assert.equal(yaml.start?.value, "2027-02-14");
    assert.equal(yaml.review.state, "approved");
    assert.ok(!("fee" in yaml || "deadline" in yaml));
    const item = readEdition(root, head).items[0]!;
    assert.equal(item.day, "2027-02-14");
    assert.ok(
      item.unknown.includes("/deadline") && item.unknown.includes("/fee"),
    );
    build(root, head);
    console.log(
      "W1 PASS: manual captures → pending 2027-02-14 / 2027-02-15 → unresolved, rejected and changed evidence refused → explicit 14 → approved YAML → unknown fee/deadline → validated TR/EN lists and details",
      item.id,
    );
    const before = snapshot();
    const withdrawn = editorial(root, head).withdraw();
    assert.throws(() => readEdition(root, head), /Stale or invalid edition/);
    assert.deepEqual(readEdition(root, withdrawn).items, []);
    const stale = spawnSync(process.execPath, ["scripts/build.ts"], {
      encoding: "utf8",
      env: {
        ...process.env,
        LIBRETUNITY_EDITION_ROOT: root,
        LIBRETUNITY_EDITION_PIN: head.generation + ":" + head.hash,
      },
    });
    assert.notEqual(stale.status, 0);
    assert.match(stale.stderr, /Stale or invalid edition/);
    assert.deepEqual(snapshot(), before);
    build(root, withdrawn);
    for (const locale of ["tr", "en"]) {
      const dir = "dist/demo/" + locale;
      assert.ok(!existsSync(join(dir, item.id)));
      assert.ok(
        !readFileSync(join(dir, "index.html"), "utf8").includes(item.id),
      );
    }
    console.log(
      "W1 PASS: stale build refused, last output unchanged and withdrawal removed both routes",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
