import test from "node:test";
import assert from "node:assert/strict";
import { checkDocs } from "../scripts/documentation.ts";
const en = "docs/en/start.md",
  tr = "docs/tr/start.md";
function check(a: string, b: string = a) {
  const docs = new Map([
    [en, "# Start\n" + a],
    [tr, "# Başla\n" + b],
  ]);
  checkDocs(docs, new Set([...docs.keys(), "docs/asset.png"]));
}
test("Markdown links, anchors and assets resolve only inside the candidate", () => {
  check(
    "![sample](../asset.png) [start](#start)",
    "![örnek](../asset.png) [başla](#başla)",
  );
  for (const bad of [
    "[bad](#missing)",
    "[bad](missing.md)",
    "![bad](bad.png)",
    "![bad](https://example.org/image.png)",
    "[bad](../../planning/local.md)",
    "[bad](%2Ftmp%2Fa)",
    "[bad](javascript:alert)",
    "<img src=x>",
  ])
    assert.throws(() => check(bad), bad);
});
test("developer paths are forbidden even outside links", () => {
  for (const path of [
    "/" + "home/example/file",
    "C:" + "\\Users\\developer",
    "~/work",
    "file:///example",
  ])
    assert.throws(() => check(path));
});
test("missing translations, code, links and examples fail", () => {
  assert.throws(() => checkDocs(new Map([[en, "# Hello"]]), new Set([en])));
  assert.throws(() => check("![example](../asset.png)", ""));
  assert.throws(() => check("`npm ci`", "`npm install`"));
  assert.throws(() => check("~~~yaml intake\nversion: 3\n~~~"));
  assert.throws(() => check("~~~yaml\nversion: 1\n~~~"));
  assert.throws(() =>
    checkDocs(new Map([["README.md", "# Hello"]]), new Set()),
  );
});
