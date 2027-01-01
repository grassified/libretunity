import { readDiscover } from "../domain/discover.ts";
import { localText } from "../io/local.ts";

// The UI reads only the synthetic, validated Discover projection.
export const discover = readDiscover(
  localText("fixtures/synthetic/w1/discover.json"),
);
export type DiscoverItem = (typeof discover.items)[number];
