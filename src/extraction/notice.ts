import type {
  Capture,
  Claim,
  Draft,
  EventDate,
  Field,
} from "../domain/workflow.ts";
import { annualTitleLabel } from "../verification/rules.ts";

type ClaimValue<T extends Claim> = T extends Claim
  ? Pick<T, "field" | "value">
  : never;
type Fact = ClaimValue<Claim>;
type DateField = "/start" | "/end" | "/deadline";

const fixedFacts = new Map<string, Fact>([
  ["Robotik", { field: "/categories", value: ["robotics"] }],
  ["Takım gerekmiyor", { field: "/team/required", value: false }],
  ["Takım gerekiyor", { field: "/team/required", value: true }],
  ["Planlandı", { field: "/status", value: "scheduled" }],
  ["İptal edildi", { field: "/status", value: "cancelled" }],
  ["Ertelendi", { field: "/status", value: "postponed" }],
  ["Ücretsiz", { field: "/fee", value: { free: true } }],
  ["Ücretli", { field: "/fee", value: { free: false } }],
  ["Ücretsiz değil", { field: "/fee", value: { free: false } }],
]);
const educationLevels = new Map([
  ["Lise", "high-school"],
  ["Üniversite", "university"],
]);
const textFields = new Map<
  string,
  "/original/title" | "/translations/0/title" | "/organizer/name"
>([
  ["Etkinlik:", "/original/title"],
  [annualTitleLabel, "/original/title"],
  ["İngilizce başlık:", "/translations/0/title"],
  ["Düzenleyen:", "/organizer/name"],
]);
const dateFields = new Map<string, DateField>([
  ["Başlangıç", "/start"],
  ["Bitiş", "/end"],
  ["Son başvuru", "/deadline"],
]);

// The compact W1 notice has ordered title, organizer, category and date slots.
// Elsewhere, prose needs an explicit label or a complete supported statement.
const compactHeader =
  /^(?:\p{Extended_Pictographic}\uFE0F? )?(?<title>[^.\r\n/]+?) \/ (?<translation>[^.\r\n/]+)\. (?<organizer>[^.\r\n]+)\. Robotik\. (?<date>\d{4}-\d{2}(?:-\d{2})?)(?=\.(?:\s|$)|$)/du;

function normalizeDate(
  input: string,
  suppliedZone?: string,
): EventDate | undefined {
  if (/^(?!0000)\d{4}-(?:0[1-9]|1[0-2])$/.test(input)) {
    return { precision: "month", value: input };
  }
  const match =
    /^(\d{4}-\d{2}-\d{2})(?:T([01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)(?: (UTC|[A-Za-z_]+(?:\/[A-Za-z_+-]+)+))?)?$/.exec(
      input,
    );
  const day = match?.[1];
  if (!day || day.startsWith("0000-")) return undefined;
  const midnight = new Date(day + "T00:00:00Z");
  if (
    !Number.isFinite(midnight.getTime()) ||
    !midnight.toISOString().startsWith(day)
  )
    return undefined;
  if (input === day) return { precision: "day", value: day };

  const value = input.split(" ", 1)[0]!;
  const zone = match[3] ?? suppliedZone;
  if (
    !zone ||
    !/^(?:UTC|[A-Za-z_]+(?:\/[A-Za-z_+-]+)+)$/.test(zone) ||
    value.endsWith("-00:00")
  )
    return undefined;
  try {
    const local = new Intl.DateTimeFormat("sv-SE", {
      timeZone: zone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).format(new Date(value));
    if (local.replace(" ", "T") === value.slice(0, 19))
      return { precision: "instant", value, zone };
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
  }
  return undefined;
}

export function extractNotice(
  capture: Capture,
  captureIndex: number,
  zone?: string,
) {
  const { id, sourceId, digest, text } = capture;
  const claims: Claim[] = [];
  const uncertain = new Set<Field>();
  const diagnostics = new Set<Draft["diagnostics"][number]>();

  function add(fact: Fact, offset: number, quote: string) {
    const length = Array.from(quote).length;
    if (
      length > 1024 ||
      (typeof fact.value === "string" &&
        [
          "/original/title",
          "/translations/0/title",
          "/organizer/name",
        ].includes(fact.field) &&
        Array.from(fact.value).length > 256)
    ) {
      diagnostics.add("unsupported-rule");
      return;
    }
    // RegExp and String offsets are UTF-16; evidence counts Unicode code points.
    const start = Array.from(text.slice(0, offset)).length;
    claims.push({
      ...fact,
      id: `claim-${captureIndex + 1}-${claims.length + 1}`,
      method: "rule",
      verification: "unverified",
      evidence: { id, sourceId, digest, start, end: start + length, quote },
    });
  }

  function addDate(
    field: DateField,
    input: string,
    offset: number,
    quote: string,
  ) {
    const value = normalizeDate(input, zone);
    if (value) add({ field, value }, offset, quote);
    else {
      diagnostics.add("ambiguous-date");
      uncertain.add(field);
    }
  }

  const compact = compactHeader.exec(text)?.indices?.groups;
  if (compact) {
    const slots = {
      title: "/original/title",
      translation: "/translations/0/title",
      organizer: "/organizer/name",
    } as const;
    for (const slot of Object.keys(slots) as (keyof typeof slots)[]) {
      const [start, end] = compact[slot]!;
      const raw = text.slice(start, end);
      const value = raw.trim();
      if (value)
        add({ field: slots[slot], value }, start + raw.indexOf(value), value);
    }
  }

  let previousEnd = 0;
  for (const delimiter of text.matchAll(/\.(?=\s|$)|\r\n?|\n|$/gu)) {
    const segment = text.slice(previousEnd, delimiter.index);
    const sentence = segment.trim();
    const offset = previousEnd + segment.indexOf(sentence);
    previousEnd = delimiter.index + delimiter[0].length;
    if (!sentence) continue;

    const fixed = fixedFacts.get(sentence);
    const label = /^([^:]+:)\s+(.+)$/u.exec(sentence);
    const textField = label && textFields.get(label[1]!);
    const date = /^(Başlangıç|Bitiş|Son başvuru):?\s+(.+)$/u.exec(sentence);
    const education =
      /^(Lise|Üniversite) öğrencileri (katılabilir|katılamaz)$/u.exec(sentence);
    if (fixed) {
      const categoryWithPeriod =
        fixed.field === "/categories" &&
        delimiter[0] === "." &&
        segment.endsWith(sentence);
      const quote = categoryWithPeriod ? sentence + "." : sentence;
      add(fixed, offset, quote);
    } else if (label && textField) {
      add({ field: textField, value: label[2]! }, offset, sentence);
    } else if (date) {
      const value = date[2]!;
      addDate(
        dateFields.get(date[1]!)!,
        value,
        offset + sentence.length - value.length,
        value,
      );
    } else if (offset === compact?.date?.[0]) {
      addDate("/start", sentence, offset, sentence);
    } else if (education) {
      const field =
        education[2] === "katılabilir"
          ? "/eligibility/education"
          : "/eligibility/excludedEducation";
      add(
        { field, value: [educationLevels.get(education[1]!)!] },
        offset,
        sentence,
      );
    } else if (/^Yaş(?:\s|:)/u.test(sentence)) {
      diagnostics.add("ambiguous-age");
      uncertain.add("/eligibility/minAge");
    } else if (
      sentence === `Resmî bağlantı: ${capture.url}` ||
      (compact &&
        offset > compact.date![1] &&
        sentence.split(/\s+/, 1)[0] === capture.url)
    ) {
      const linkOffset = offset + sentence.indexOf(capture.url);
      add({ field: "/official", value: capture.url }, linkOffset, capture.url);
    }
  }

  return { claims, uncertain, diagnostics };
}
