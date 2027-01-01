import { posix } from "node:path";
import { markdownToMdast, type MdastNode } from "satteri";
import Slugger from "github-slugger";
import { parse, kinds } from "../src/domain/contracts.ts";

function content(node: MdastNode): string {
  if ("children" in node) return node.children.map(content).join("");
  return "value" in node ? node.value : "";
}

function profile(
  file: string,
  text: string,
  files: Set<string>,
  anchors: Map<string, Set<string>>,
) {
  if (
    /(?:\/(?:home|Users|private|tmp|root|mnt)\/|[a-z]:[\\/](?:Users|Documents and Settings)[\\/]|~[\\/]|file:\/\/|\$HOME\b|%USERPROFILE%|libretunity-master-prompt|docs\/internal\/)/i.test(
      text,
    )
  )
    throw Error(file + " contains a machine-specific or private reference");
  const signature: string[] = [];
  function visit(n: MdastNode) {
    if (n.type === "html") throw Error(file + " use Markdown links and images");
    if (["listItem", "paragraph", "tableRow"].includes(n.type))
      signature.push(n.type);
    if (n.type === "heading") signature.push("h" + n.depth);
    if (n.type === "inlineCode") signature.push("code " + n.value);
    if (n.type === "code") {
      signature.push("example " + n.lang + " " + n.value);
      if (n.lang === "yaml" || n.lang === "yml") {
        const kind = kinds.find((k) => k === n.meta);
        if (!kind) throw Error(file + " YAML examples require a schema family");
        parse(kind, n.value);
      } else if (n.lang === "json") JSON.parse(n.value);
      else if (n.lang !== "sh" && n.lang !== "mermaid")
        throw Error(file + " unrecognized example");
    }
    if (n.type === "link" || n.type === "image" || n.type === "definition") {
      const url = decodeURIComponent(n.url);
      if (!url || /\\|^\/|\p{Cc}/u.test(url))
        throw Error(file + " unsafe link");
      if (url.startsWith("https://")) {
        if (n.type === "image") throw Error(file + " use a local image");
        new URL(url);
        signature.push(url);
      } else {
        if (/^[a-z]+:/i.test(url)) throw Error(file + " unsafe scheme");
        const [path, hash] = url.split("#");
        const target = path
          ? posix.join(posix.dirname(file), path).replace(/\/$/, "")
          : file;
        if (!files.has(target) || (hash && !anchors.get(target)?.has(hash)))
          throw Error(file + " broken target " + url);
        signature.push(target.replace(/^docs\/(tr|en)\//, "docs/"));
      }
    }
    if ("children" in n) n.children.forEach(visit);
  }
  visit(markdownToMdast(text));
  return signature.sort().join("\n");
}

export function checkDocs(docs: Map<string, string>, files: Set<string>) {
  const anchors = new Map<string, Set<string>>();
  for (const [name, text] of docs) {
    const slugger = new Slugger();
    anchors.set(
      name,
      new Set(
        markdownToMdast(text)
          .children.filter((n) => n.type === "heading")
          .map((n) => slugger.slug(content(n))),
      ),
    );
  }
  const check = (f: string, t: string) => profile(f, t, files, anchors);
  for (const [file, text] of docs) {
    if (file.startsWith("docs/") && file !== "docs/architecture.md") {
      const pair = file.replace(/^docs\/(tr|en)\//, (_, lang) =>
        lang === "en" ? "docs/tr/" : "docs/en/",
      );
      const other = docs.get(pair);
      if (
        pair === file ||
        !other ||
        text.trim() === other.trim() ||
        check(file, text) !== check(pair, other)
      )
        throw Error(file + " missing or divergent translation");
    } else {
      const [intro, tr, en, extra] = text.split(/^## (?:Türkçe|English)\s*$/m);
      if (
        extra !== undefined ||
        !tr?.trim() ||
        !en?.trim() ||
        tr.trim() === en.trim() ||
        !text.includes("## Türkçe") ||
        !text.includes("## English") ||
        check(file, tr) !== check(file, en)
      )
        throw Error(file + " check root translations");
      check(file, intro ?? "");
    }
  }
}
