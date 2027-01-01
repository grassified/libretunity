import type { Discover, Locale } from "../domain/contracts.ts";
type Sortable = Pick<Discover["items"][number], "day" | "id" | "title">;
export function index<T extends Sortable>(items: readonly T[], locale: Locale) {
  return items.toSorted(
    (a, b) =>
      a.day.localeCompare(b.day) ||
      a.title[locale].localeCompare(b.title[locale], locale) ||
      a.id.localeCompare(b.id, "en"),
  );
}
