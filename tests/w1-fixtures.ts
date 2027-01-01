import { localText } from "../src/io/local.ts";
import type { SyntheticDecision } from "../src/verification/synthetic.ts";

export const sample = (file: string) =>
  localText("fixtures/synthetic/w1/" + file);
export const source = localText("fixtures/synthetic/source.yaml");
const pair = (name: string) => ({ capture: sample(name + ".yaml"), source });
export const workshop = {
  draft: sample("pending.yaml"),
  inputs: [pair("notice-a"), pair("notice-b")],
};
export const partial = {
  draft: sample("partial.yaml"),
  inputs: [pair("rules")],
};
// This file describes a test vector. Only the local test invokes the reviewer.
export const decision: SyntheticDecision = JSON.parse(
  sample("resolution.json"),
);
