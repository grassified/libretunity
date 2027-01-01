import type { Capture, Draft, Discover } from "./workflow.ts";
import { localText } from "../io/local.ts";
import { Ajv2020 } from "ajv/dist/2020.js";
import formats from "ajv-formats";
import { isAlias, isCollection, isScalar, parseDocument, visit } from "yaml";

export const locales = ["tr", "en"] as const;
export type Locale = (typeof locales)[number];
export type * from "./workflow.ts";
export type MatchResult = {
  outcome: "eligible" | "ineligible" | "verify" | "outside-preferences";
  reasons: readonly string[];
};

type Palette = Record<"surface" | "text" | "accent" | "focus", string>;
type Copy = { locale: string; title: string };
// Narrow read views. The JSON schemas are authoritative for the full records.
interface Records {
  capture: Capture;
  draft: Draft;
  discover: Discover;
  source: {
    id: string;
    name: string;
    url: string;
    adapter: string;
    plugin?: string;
    schedule?: { zone: string };
    policy: { mode: string; rights: string; robots: string; approval?: string };
  };
  community: { id: string; theme: string; filter?: { sources?: string[] } };
  intake: {
    version: 1;
    locale: string;
    url?: string;
    text: string;
    publicPermission: boolean;
  };
  theme: {
    name: Record<Locale, string>;
    id: string;
    light: Palette;
    dark: Palette;
    font: "system" | "sans" | "serif";
    radius: number;
    logo?: string;
    alt?: unknown;
    amoled?: Palette;
  };
  opportunity: {
    id: string;
    revision: number;
    original: Copy;
    translations?: Copy[];
    organizer: { name: string };
    categories: string[];
    official: string;
    status: string;
    start?: { precision: string; value: string };
    team?: { required: boolean; min?: number; max?: number };
    fee?: { free?: boolean };
    eligibility?: unknown;
    notApplicable?: string[];
    conflicts?: unknown[];
    review: { state: string; at?: string };
    history: { revision: number; action: string; at: string }[];
    evidence: {
      id: string;
      source: string;
      url: string;
      retrieved: string;
      fields: string[];
      basis?: string;
      locator?: string;
    }[];
  };
}
export type Opportunity = Records["opportunity"];
const ajv = new Ajv2020({ ownProperties: true });
formats(ajv);
export const kinds = [
  "source",
  "community",
  "intake",
  "theme",
  "opportunity",
  "capture",
  "draft",
  "discover",
] as const;
const validators = new Map(
  kinds.map((kind) => [
    kind,
    ajv.compile(JSON.parse(localText("schemas/" + kind + "-v1.json"))),
  ]),
);
export function parse<K extends keyof Records>(
  kind: K,
  text: string,
): Records[K] {
  if (typeof text !== "string" || Buffer.byteLength(text) > 65536)
    throw Error("YAML too large");
  const doc = parseDocument(text, {
    schema: "core",
    version: "1.2",
    stringKeys: true,
    prettyErrors: false,
  });
  if (
    doc.errors.length ||
    doc.warnings.length ||
    doc.directives?.yaml.version !== "1.2"
  )
    throw Error("Invalid YAML");
  let nodes = 0;
  visit(doc, (_, node, path) => {
    if (
      ++nodes > 2000 ||
      path.filter(isCollection).length > 12 ||
      (isScalar(node) &&
        typeof node.value === "number" &&
        (!Number.isSafeInteger(node.value) ||
          !/^(0|[1-9][0-9]*)$/.test(node.source ?? ""))) ||
      (isScalar(node) &&
        typeof node.value === "string" &&
        (!node.value.trim() ||
          /[\p{Cc}\p{Bidi_Control}]/u.test(
            node.value.replace(/[\t\r\n]/g, ""),
          ) ||
          !node.value.isWellFormed())) ||
      isAlias(node) ||
      typeof node !== "object" ||
      node === null ||
      ("tag" in node && node.tag) ||
      ("anchor" in node && node.anchor)
    )
      throw Error("Unsupported YAML");
  });
  const value: unknown = doc.toJS({ maxAliasCount: 0 });
  const validate = validators.get(kind);
  if (!validate?.(value)) throw Error("Invalid " + kind + " v1");
  checkFields(value);
  return value as Records[K];
}

// Additional local input profile. Never use syntax validation as fetch permission.
function checkFields(value: unknown): void {
  if (!value || typeof value !== "object") return;
  for (const [key, v] of Object.entries(value)) {
    if (typeof v !== "string") {
      checkFields(v);
      continue;
    }
    if (
      ["url", "official", "registration", "terms"].includes(key) ||
      (key === "value" &&
        "field" in value &&
        (value.field === "/official" || value.field === "/registration"))
    ) {
      const host = v.slice(8).split("/")[0] ?? "";
      if (
        !URL.canParse(v) ||
        new URL(v).hostname !== host.toLowerCase() ||
        host.length > 253 ||
        !/\.[a-z]{2,63}$/i.test(host) ||
        host
          .split(".")
          .some(
            (label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label),
          ) ||
        /[\\<>"\s\p{Cc}]|%(?![a-f0-9]{2})|%(?:00|0a|0d|5c)/iu.test(v)
      )
        throw Error("Invalid HTTPS reference");
    }
    if (key === "zone") {
      try {
        new Intl.DateTimeFormat("en", { timeZone: v });
      } catch {
        throw Error("Invalid time zone");
      }
    }
    if (
      ["at", "retrieved", "checkedAt", "published"].includes(key) ||
      (key === "value" && "precision" in value && value.precision === "instant")
    ) {
      if (
        !/^\d{4}-\d\d-\d\dT\d\d:\d\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(
          v,
        ) ||
        v.endsWith("-00:00") ||
        !Number.isFinite(Date.parse(v))
      )
        throw Error("Invalid timestamp");
    }
  }
}
