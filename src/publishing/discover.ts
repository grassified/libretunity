import { readEdition } from "./editorial.ts";
import { isAbsolute } from "node:path";
import { sha256 } from "../domain/capture.ts";
import { localText } from "../io/local.ts";
import { projectWorkshop } from "../verification/synthetic.ts";

// Independently pin the synthetic edition. Neither the example JSON nor
// a serialized review decision is a build input. Change pins only in review.
export function pinnedWorkshop(source: string, yaml: string) {
  if (
    sha256(source) !==
      "e914642b1f03ea0cb5e36de41d47c24a6a01522c3cf9225abc8b964e923659f6" ||
    sha256(yaml) !==
      "55401665d5e85a00a13da752c7db18cd8aaea33f725b16157de8ab3a30af1ef4"
  )
    throw Error("Beklenmeyen atölye sürümü / Unexpected workshop revision");
  return projectWorkshop(source, yaml);
}
// Optional local override from the trusted build operator only. Partial
// settings must fail, especially after withdrawal. Never read a decision.
function buildProjection() {
  const root = process.env["LIBRETUNITY_EDITION_ROOT"];
  const pin = process.env["LIBRETUNITY_EDITION_PIN"];
  if (root !== undefined || pin !== undefined) {
    if (
      !root ||
      !isAbsolute(root) ||
      !pin ||
      !/^[1-9]\d{0,5}:[0-9a-f]{64}$/.test(pin)
    )
      throw Error("Geçersiz sürüm ayarı / Invalid edition settings");
    const [generation, hash] = pin.split(":");
    return readEdition(root, { generation: Number(generation), hash: hash! });
  }
  return pinnedWorkshop(
    localText("fixtures/synthetic/source.yaml"),
    localText("fixtures/synthetic/w1/canonical.yaml"),
  );
}
export const discover = buildProjection();
