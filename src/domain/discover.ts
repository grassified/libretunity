import { parse, type Discover } from "./contracts.ts";

// Build-time shape check for an already permitted synthetic catalog.
// A valid public file carries no authority to write a canonical record.
export function readDiscover(json: string): Discover {
  if (typeof json !== "string" || Buffer.byteLength(json) > 65536)
    throw Error("Invalid catalog size");
  try {
    JSON.parse(json);
  } catch {
    throw Error("Invalid catalog JSON");
  }
  const catalog = parse("discover", json);
  const ids = new Set<string>();
  for (const item of catalog.items) {
    if (
      ids.has(item.id) ||
      item.day.startsWith("0000-") ||
      item.review.at.startsWith("0000-")
    )
      throw Error("Invalid catalog entry");
    ids.add(item.id);
  }
  return catalog;
}
