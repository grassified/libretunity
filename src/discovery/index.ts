import type { Locale } from "../domain/contracts.ts";
import type { Item } from "../publishing/demo.ts";
export function index(items: readonly Item[], locale: Locale) {
  return items.toSorted(
    (a, b) =>
      a.day.localeCompare(b.day) ||
      a.title[locale].localeCompare(b.title[locale], locale) ||
      a.id.localeCompare(b.id, "en"),
  );
}
