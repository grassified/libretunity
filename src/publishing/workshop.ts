import { acquire } from "../acquisition/index.ts";
import { extract } from "../extraction/index.ts";
import { readDraft } from "../domain/draft.ts";
import { localText } from "../io/local.ts";
import { verifyDemo } from "../verification/demo.ts";

// Closed, one-source W1 registry. The operator supplies entry metadata,
// never a source document or a path from the submitted announcement.
export function prepareWorkshop(
  sourceId: string,
  entries: readonly {
    bytes: Uint8Array;
    entryId: string;
    retrieved: string;
    published?: string;
  }[],
) {
  const source = localText("fixtures/synthetic/source.yaml");
  verifyDemo(source, []);
  if (sourceId !== "demo-source" || entries.length !== 2)
    throw Error("Geçersiz atölye girdisi / Invalid workshop input");
  const captures = entries.flatMap((entry) =>
    acquire({ ...entry, sourceYaml: source, sourceType: "manual" }),
  );
  const draft = extract(captures);
  // Preserve the stable capture-derived identity in the demo namespace.
  draft.id = draft.id.replace(/^draft-/, "demo-");
  const input = {
    inputs: captures.map((c) => ({ source, capture: JSON.stringify(c) })),
    draft: JSON.stringify(draft),
  };
  readDraft(input);
  return input;
}
