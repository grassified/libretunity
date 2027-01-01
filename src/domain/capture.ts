import { createHash } from "node:crypto";
import { parse, type Capture } from "./contracts.ts";

export function sha256(text: string) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

export function captureIdentity(
  input: Pick<Capture, "sourceId" | "sourceType" | "url" | "entryId" | "text">,
) {
  const { sourceId, sourceType, entryId, url, text } = input;
  return {
    id: sha256(
      JSON.stringify([
        sourceId,
        sourceType,
        entryId === undefined ? "url" : "entry",
        entryId ?? url,
      ]),
    ),
    digest: sha256(text),
  };
}

// Match a supplied source snapshot. This grants no rights and opens no URL.
export function readCapture(yaml: string, sourceYaml: string): Capture {
  const source = parse("source", sourceYaml);
  const capture = parse("capture", yaml);
  const expected = captureIdentity(capture);
  const rss = capture.sourceType === "rss-fixture";
  if (
    source.id !== capture.sourceId ||
    new URL(source.url).origin !== new URL(capture.url).origin ||
    (rss && source.adapter !== "rss") ||
    capture.provenance !== (rss ? "offline-fixture" : "intentional") ||
    capture.id !== expected.id ||
    capture.digest !== expected.digest ||
    capture.retrieved.startsWith("0000-") ||
    capture.published?.startsWith("0000-") ||
    (capture.published &&
      Date.parse(capture.published) > Date.parse(capture.retrieved))
  )
    throw Error("Invalid capture context");
  return capture;
}

export function compareCaptures(a: Capture, b: Capture) {
  if (a.id !== b.id) return "distinct";
  return a.digest === b.digest ? "repeat" : "revision";
}
