import { parse } from "../domain/contracts.ts";
import { stringify } from "yaml";

// Export only the portable intake fields. No path, persistence or review action.
export function exportDraft(input: string) {
  const { version, locale, text, url, publicPermission } = parse(
    "intake",
    input,
  );
  const output = stringify({
    version,
    locale,
    text,
    ...(url ? { url } : {}),
    publicPermission,
  });
  parse("intake", output);
  return output;
}
