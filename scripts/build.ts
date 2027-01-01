import { discover } from "../src/publishing/discover.ts";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmdirSync,
  rmSync,
} from "node:fs";
import { join, posix, relative, sep } from "node:path";
import { assets } from "../src/io/assets.ts";
import { catalog, items } from "../src/publishing/demo.ts";
import { checkAssets, checkBundle, localText } from "../src/io/local.ts";
import { locales } from "../src/domain/contracts.ts";

function checkOutput(dir: string) {
  if (!lstatSync(dir).isDirectory()) throw Error("Unexpected output directory");
  const expected = new Set([
    "index.html",
    ...Object.keys(assets),
    "demo/catalog-v1.json",
    "demo/discover-v1.json",
    ...locales.flatMap((l) => [
      "demo/" + l + "/index.html",
      ...items.map(({ id }) => "demo/" + l + "/" + id + "/index.html"),
    ]),
  ]);
  const pages = [...expected].filter((path) => path.endsWith(".html"));
  const directories = new Set([...expected].map((path) => posix.dirname(path)));
  for (const item of readdirSync(dir, {
    recursive: true,
    withFileTypes: true,
  })) {
    const path = relative(dir, join(item.parentPath, item.name))
      .split(sep)
      .join("/");
    if (item.isDirectory() && directories.has(path)) continue;
    if (
      !item.isFile() ||
      !expected.delete(path) ||
      lstatSync(join(dir, path)).nlink !== 1
    )
      throw Error("Unexpected static output");
  }
  if (expected.size) throw Error("Incomplete static output");
  checkBundle(dir);
  if (localText("demo/catalog-v1.json", dir) !== JSON.stringify(catalog))
    throw Error("Unexpected catalog projection");
  if (localText("demo/discover-v1.json", dir) !== JSON.stringify(discover))
    throw Error("Geçersiz keşif çıktısı / Unexpected Discover projection");
  for (const path of pages) {
    const page = localText(path, dir);
    const locale = path.split("/")[1] ?? "tr";
    if (
      /private-sentinel|synthetic-editor|ev-workshop/i.test(page) ||
      !page.startsWith('<!DOCTYPE html><html lang="' + locale + '"') ||
      !page.includes('<main id="main"') ||
      !page.includes("</main>") ||
      !page.trimEnd().endsWith("</body></html>")
    )
      throw Error("Incomplete static page");
  }
}

// One build at a time per checkout. Never publish a failed prerender.
export function replaceOutput(
  root: string,
  render: (directory: string) => void,
) {
  checkAssets(root);
  const output = join(root, "dist"),
    cache = join(root, ".astro");
  if (existsSync(output) && !lstatSync(output).isDirectory())
    throw Error("Unexpected output path");
  mkdirSync(cache, { recursive: true });
  const lock = join(cache, "build.lock");
  try {
    mkdirSync(lock);
  } catch (error) {
    throw Error(
      "Cannot acquire .astro/build.lock. Check active builds and recovery instructions.",
      { cause: error },
    );
  }
  try {
    publish(cache, output, render);
  } finally {
    rmdirSync(lock);
  }
}

function publish(
  cache: string,
  output: string,
  render: (directory: string) => void,
) {
  const stage = mkdtempSync(join(cache, "stage-"));
  const next = join(stage, "next"),
    previous = join(stage, "previous");
  let preserve = false;
  try {
    render(next);
    checkOutput(next);
    if (existsSync(output)) renameSync(output, previous);
    try {
      renameSync(next, output);
    } catch (error) {
      if (existsSync(previous)) {
        preserve = true;
        renameSync(previous, output);
        preserve = false;
      }
      throw error;
    }
  } finally {
    if (!preserve) rmSync(stage, { recursive: true, force: true });
    else console.error("Recover previous output from", previous);
  }
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  if (args[0] === "--subpath") {
    process.env["LIBRETUNITY_BASE"] = "/libretunity/";
    args.shift();
  }
  if (
    args.some(
      (arg) => !["--force", "--timings", "--verbose", "--silent"].includes(arg),
    )
  )
    throw Error(
      "Use npm run build or npm run build:subpath with optional logging, timing or force flags",
    );
  replaceOutput(".", (directory) => {
    execFileSync(
      process.execPath,
      ["scripts/astro.ts", "build", ...args, "--outDir", directory],
      { stdio: "inherit" },
    );
  });
  console.log("Static output ready in dist/");
}
