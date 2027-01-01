import { localText } from "../io/local.ts";
import { verifyDemo } from "../verification/demo.ts";
const read = (file: string) =>
  localText("fixtures/synthetic/" + file + ".yaml");
const fixtures = ["demo-robotics"];
export const items = verifyDemo(read("source"), fixtures.map(read));
if (items.some((item, i) => item.id !== fixtures[i]))
  throw Error("Fixture ID changed");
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
