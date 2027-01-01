import { parse, type Opportunity } from "../domain/contracts.ts";

function approved(record: Opportunity, sourceId: string) {
  const {
    id,
    revision,
    review,
    history,
    original,
    translations,
    start,
    team,
    evidence,
    official,
  } = record;
  const last = history.at(-1);
  if (
    !/^demo-[a-z0-9-]+$/.test(id) ||
    history.length < 2 ||
    review.state !== "approved" ||
    !review.at ||
    last?.action !== "approve" ||
    last.revision !== revision ||
    last.at !== review.at ||
    history.some(
      (item, i) =>
        "related" in item ||
        item.action !==
          (i === 0
            ? "create"
            : i === history.length - 1
              ? "approve"
              : "edit") ||
        item.revision !== i + 1 ||
        Date.parse(item.at) > Date.parse(history[i + 1]?.at ?? item.at),
    )
  )
    throw Error("Invalid demo approval");
  const en = translations?.[0];
  if (
    original.locale !== "tr" ||
    translations?.length !== 1 ||
    en?.locale !== "en" ||
    "description" in original ||
    "description" in en ||
    !en.title.trim() ||
    !original.title.trim()
  )
    throw Error("Expected TR and EN titles");
  // Fail closed outside the demonstrated day-only, individual-entry profile.
  if (
    record.categories.length !== 1 ||
    record.categories[0] !== "robotics" ||
    record.status !== "scheduled" ||
    start?.precision !== "day" ||
    "zone" in start ||
    start.value.startsWith("0000-") ||
    "url" in record.organizer ||
    team?.required !== false ||
    team.min !== undefined ||
    team.max !== undefined ||
    record.notApplicable?.length !== 1 ||
    record.notApplicable[0] !== "/team/min" ||
    Object.keys(record).some(
      (key) =>
        ![
          "version",
          "id",
          "revision",
          "original",
          "translations",
          "organizer",
          "categories",
          "start",
          "team",
          "official",
          "status",
          "review",
          "notApplicable",
          "evidence",
          "history",
        ].includes(key),
    )
  )
    throw Error("Unsupported demo facts");
  const proof = evidence[0];
  const covered = [
    "/original",
    "/organizer",
    "/categories",
    "/start",
    "/team",
    "/official",
    "/status",
  ];
  if (
    evidence.length !== 1 ||
    !proof?.locator?.trim() ||
    "span" in proof ||
    "digest" in proof ||
    proof.fields.length !== covered.length ||
    proof.basis !== "human" ||
    proof.source !== sourceId ||
    proof.url !== official ||
    official !== "https://example.org/news/robot" ||
    Date.parse(proof.retrieved) > Date.parse(review.at) ||
    !covered.every((field) => proof.fields.includes(field))
  )
    throw Error("Invalid demo evidence");
  return {
    id,
    revision,
    title: { tr: original.title, en: en.title },
    day: start.value,
    organizer: record.organizer.name,
    categories: record.categories,
    teamRequired: team.required,
    notApplicable: record.notApplicable,
    source: { id: sourceId, url: official },
    review: { state: review.state, at: review.at },
  };
}

export function verifyDemo(sourceYaml: string, items: readonly string[]) {
  const source = parse("source", sourceYaml);
  if (
    source.id !== "demo-source" ||
    source.policy.mode !== "off" ||
    source.url !== "https://example.org/news" ||
    source.adapter !== "html" ||
    source.plugin !== undefined ||
    source.policy.rights !== "unresolved" ||
    source.policy.robots !== "pending" ||
    "checkedAt" in source.policy ||
    "terms" in source.policy ||
    source.policy.approval !== undefined
  )
    throw Error("Expected disabled synthetic source");
  const seen = new Set<string>();
  return items.map((text) => {
    const item = approved(parse("opportunity", text), source.id);
    if (seen.has(item.id)) throw Error("Duplicate opportunity");
    seen.add(item.id);
    return item;
  });
}
