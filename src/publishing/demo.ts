import { sha256 } from "../domain/capture.ts";
import { localText } from "../io/local.ts";
import { verifyDemo } from "../verification/demo.ts";
const read = (file: string) =>
  localText("fixtures/synthetic/" + file + ".yaml");
// The W0 route is a fixed, trusted example. A matching ID and a serialized
// approval alone must never turn arbitrary YAML into a build input.
export function pinnedDemo(source: string, record: string) {
  if (
    sha256(source) !==
      "e914642b1f03ea0cb5e36de41d47c24a6a01522c3cf9225abc8b964e923659f6" ||
    sha256(record) !==
      "dc08ec160de40dc5ed6d7df7b03a293476b6295dcf7ba7d366107b3b3793d2af"
  )
    throw Error("Unexpected demo revision");
  return verifyDemo(source, [record]);
}
export const items = pinnedDemo(read("source"), read("demo-robotics"));
// The HTML additionally shows the evidence-backed organizer and categories.
// Keep the v1 reader contract explicit even if verification gains fields.
export const catalog = {
  version: 1,
  synthetic: true,
  items: items.map(
    ({
      id,
      revision,
      title,
      day,
      teamRequired,
      notApplicable,
      source,
      review,
    }) => ({
      id,
      revision,
      title,
      day,
      teamRequired,
      notApplicable,
      source,
      review,
    }),
  ),
};
export type Item = (typeof items)[number];
