import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
  rmdirSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { sha256 } from "../domain/capture.ts";
import { readDiscover } from "../domain/discover.ts";
import { readDraft, type ReviewInput } from "../domain/draft.ts";
import { localText } from "../io/local.ts";
import { projectWorkshop, syntheticReview } from "../verification/synthetic.ts";

// Keep this checkpoint separately in the trusted harness. Never take it
// from the submitted documents or infer it by hashing a directory on open.
type Head = Readonly<{ generation: number; hash: string }>;
const empty = JSON.stringify({ version: 1, synthetic: true, items: [] });
const stale = "Eski veya geçersiz sürüm / Stale or invalid edition";

function checkCurrent(root: string, head?: Head) {
  if (!lstatSync(root).isDirectory()) throw Error(stale);
  const names = readdirSync(root).filter(
    (n) => !n.startsWith(".stage-") && n !== ".lock",
  );
  const count = head?.generation ?? 0;
  if (
    names.length !== count ||
    (head && count < 1) ||
    names.some((n) => !/^v[1-9]\d*$/.test(n) || Number(n.slice(1)) > count)
  )
    throw Error(stale);
}

function inspect(dir: string, head: Head) {
  if (!lstatSync(dir).isDirectory()) throw Error(stale);
  function read(name: string) {
    const stat = lstatSync(join(dir, name));
    const value = localText(name, dir);
    if (stat.nlink !== 1 || stat.size !== Buffer.byteLength(value))
      throw Error(stale);
    return value;
  }
  const json = read("discover.json");
  const digest = read("context.sha256");
  const yaml = json === empty ? "" : read("canonical.yaml");
  if (
    readdirSync(dir).length !== (yaml ? 3 : 2) ||
    sha256(JSON.stringify([head.generation, digest, yaml, json])) !== head.hash
  )
    throw Error(stale);
  if (yaml) {
    const projection = projectWorkshop(
      localText("fixtures/synthetic/source.yaml"),
      yaml,
    );
    if (
      JSON.stringify(projection) !== json ||
      projection.items[0]?.revision !== head.generation + 1
    )
      throw Error(stale);
  }
  return { yaml, digest, catalog: readDiscover(json) };
}
function current(root: string, head: Head) {
  checkCurrent(root, head);
  return inspect(join(root, "v" + head.generation), head);
}
export function readEdition(root: string, head: Head) {
  return current(root, head).catalog;
}

// One trusted private workspace per synthetic event. A directory rename
// commits both files together. Never serve this directory or import decisions.
export function editorial(root: string, head?: Head) {
  if (!head) checkCurrent(root);
  const prior = head && current(root, head);
  if (prior && !prior.yaml) throw Error(stale);
  const review = syntheticReview(prior);
  function save(digest: string, yaml: string, json: string) {
    const generation = (head?.generation ?? 0) + 1;
    const next = Object.freeze({
      generation,
      hash: sha256(JSON.stringify([generation, digest, yaml, json])),
    });
    const lock = join(root, ".lock");
    mkdirSync(lock, { mode: 0o700 });
    try {
      if (head) current(root, head);
      else checkCurrent(root);
      const stage = mkdtempSync(join(root, ".stage-"));
      try {
        function write(name: string, value: string) {
          writeFileSync(join(stage, name), value, { flag: "wx", mode: 0o600 });
        }
        write("context.sha256", digest);
        if (yaml) write("canonical.yaml", yaml);
        write("discover.json", json);
        inspect(stage, next);
        renameSync(stage, join(root, "v" + generation));
        return next;
      } catch (error) {
        rmSync(stage, { recursive: true, force: true });
        throw error;
      }
    } finally {
      rmdirSync(lock);
    }
  }
  return {
    approve: review.approve,
    close: review.close,
    publish(input: ReviewInput, receipt: unknown) {
      const result = review.publish(input, receipt);
      return save(
        readDraft(input).digest,
        result.yaml,
        JSON.stringify(result.catalog),
      );
    },
    withdraw() {
      if (!prior) throw Error(stale);
      return save(prior.digest, "", empty);
    },
  };
}
