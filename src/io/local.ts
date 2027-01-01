import { assets } from "./assets.ts";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

// Trusted checkout, fixed relative names. Never resolve a submitted file name.
export function localText(path: string, root = ".") {
  let file = root;
  for (const segment of path.split("/")) {
    if (!/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]*$/.test(segment))
      throw Error("Invalid local path");
    file = join(file, segment);
    if (lstatSync(file).isSymbolicLink()) throw Error("Linked input refused");
  }
  const stat = lstatSync(file);
  if (!stat.isFile() || stat.size > 65536) throw Error("Invalid local file");
  return new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(file));
}

// Flat, passive path artwork only. Reject references, CSS, XML features and
// other active content even if someone updates a digest without review.
const drawing =
  /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 [1-9]\d{0,3} [1-9]\d{0,3}">(?:\s*<path fill="#[a-fA-F0-9]{6}" d="[MLHVCSQTAZmlhvcsqtaz0-9., -]+"\/>)+\s*<\/svg>\s*$/;
export function validateAsset(path: string, bytes: Buffer) {
  if (
    !/^assets\/[a-z][a-z0-9-]*\.(svg|woff2)$/.test(path) &&
    path !== "assets/ofl.txt"
  )
    throw Error("Invalid asset path");
  if (bytes.length > 65536 || !bytes.length) throw Error("Invalid asset size");
  if (
    path.endsWith(".svg") &&
    !drawing.test(new TextDecoder("utf-8", { fatal: true }).decode(bytes))
  )
    throw Error("Unsafe SVG");
  if (
    path.endsWith(".woff2") &&
    (bytes.length < 48 ||
      bytes.toString("latin1", 0, 4) !== "wOF2" ||
      bytes.readUInt32BE(8) !== bytes.length ||
      bytes.readUInt32BE(16) > 524288)
  )
    throw Error("Invalid WOFF2");
  if (createHash("sha256").update(bytes).digest("hex") !== assets[path])
    throw Error("Unreviewed asset: " + path);
}
export function checkBundle(dir: string) {
  const folder = join(dir, "assets");
  if (!lstatSync(folder).isDirectory()) throw Error("Invalid assets directory");
  const remaining = new Set(Object.keys(assets));
  for (const file of readdirSync(folder)) {
    const path = "assets/" + file;
    const stat = lstatSync(join(dir, path));
    if (
      !remaining.delete(path) ||
      !stat.isFile() ||
      stat.nlink !== 1 ||
      stat.size > 65536
    )
      throw Error("Unexpected public asset or link");
    validateAsset(path, readFileSync(join(dir, path)));
  }
  if (remaining.size)
    throw Error("Missing reviewed asset: " + [...remaining].join(", "));
}
export function checkAssets(root = ".") {
  const dir = join(root, "public");
  if (!lstatSync(dir).isDirectory() || readdirSync(dir).join() !== "assets")
    throw Error("Unexpected public asset");
  checkBundle(dir);
  for (const name of ["dist", ".astro"])
    if (
      lstatSync(join(root, name), { throwIfNoEntry: false })?.isSymbolicLink()
    )
      throw Error("Linked output refused");
}
