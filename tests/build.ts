import { workflow } from "./workflow.ts";
import { readEdition } from "../src/publishing/editorial.ts";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { locales } from "../src/domain/contracts.ts";
import { messages } from "../src/ui/messages.ts";
import { catalog } from "../src/publishing/demo.ts";
import { discover } from "../src/discovery/catalog.ts";
const escapeText = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function build(
  base: string,
  expected = discover,
  edition: Record<string, string> = {},
) {
  execFileSync(process.execPath, ["scripts/build.ts"], {
    env: {
      ...process.env,
      ...edition,
      ASTRO_TELEMETRY_DISABLED: "1",
      LIBRETUNITY_BASE: base,
      TZ: process.env["TZ"] ?? "UTC",
    },
    stdio: "inherit",
  });
  const read = (name: string) => readFileSync("dist/" + name, "utf8");
  assert.deepEqual(JSON.parse(read("demo/catalog-v1.json")), catalog);
  const exported = read("demo/discover-v1.json");
  assert.deepEqual(JSON.parse(exported), expected);
  assert.doesNotMatch(
    exported,
    /private-sentinel|synthetic-editor|history|digest|evidence|locator|claims|resolution/i,
  );
  for (const locale of locales) {
    const m = messages[locale];
    const path = "demo/" + locale + "/";
    const other = locale === "tr" ? "en" : "tr";
    const list = read(path + "index.html");
    assert.ok(list.includes('href="' + base + "demo/" + other + '/"'));
    for (const item of expected.items) {
      assert.ok(list.includes('href="' + base + path + item.id + '/"'));
      const detail = read(path + item.id + "/index.html");
      assert.ok(detail.includes('href="' + base + path + '"'));
      assert.ok(
        detail.includes(
          'href="' + base + "demo/" + other + "/" + item.id + '/"',
        ),
      );
      for (const html of [list, detail]) {
        assert.ok(html.includes('href="' + item.source.url + '"'));
        for (const required of [
          'lang="' + locale + '"',
          m.demo,
          m.review,
          m.source,
          m.status,
          m.scheduled,
          m.unknown,
          escapeText(item.title[locale]),
          m.deadline,
          m.place,
          m.missing,
          ...item.categories.map((c) => (c === "robotics" ? m.robotics : c)),
          escapeText(item.organizer),
          base + "assets/",
          base + "demo/catalog-v1.json",
        ])
          assert.ok(html.includes(required), required);
        assert.doesNotMatch(
          html,
          /<Workshop>|<Atölye>|ev-demo|Synthetic notice/i,
        );
      }
    }
  }
  const landing = read("index.html");
  for (const locale of locales)
    assert.ok(landing.includes('href="' + base + "demo/" + locale + '/"'));
  const files = readdirSync("dist", { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => (entry.parentPath + "/" + entry.name).replaceAll("\\", "/"))
    .sort();
  for (const path of files.filter((f) => f.endsWith(".html"))) {
    const html = readFileSync(path, "utf8");
    assert.doesNotMatch(
      html,
      /private-sentinel|synthetic-editor|missing-publication|diagnostics|notice-[ab]|claim-1-|ev-workshop|javascript:|Synthetic notice|ev-demo/i,
    );
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
      (m) => m[1],
    );
    assert.deepEqual(
      scripts,
      ["init", "controls"].map((name) =>
        readFileSync("src/ui/" + name + ".js", "utf8"),
      ),
    );
    assert.doesNotMatch(
      html.replace(/<script>[\s\S]*?<\/script>/g, ""),
      /<script\b|\son[a-z]+=|@import|srcset=|<iframe|<object/i,
    );
    for (const [, font] of html.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
      assert.ok(
        ["latin", "latin-ext"].some(
          (n) => font === base + "assets/" + n + ".woff2",
        ),
        font,
      );
    }
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (url === "#main" || url === "https://example.org/news/robot") continue;
      assert.ok(url?.startsWith(base), url);
      assert.ok(
        files.includes(
          "dist/" +
            url!.slice(base.length) +
            (url!.endsWith("/") ? "index.html" : ""),
        ),
        url,
      );
    }
  }
  return files.map((file) => [file, readFileSync(file)]);
}
workflow((root, head) =>
  build("/", readEdition(root, head), {
    LIBRETUNITY_EDITION_ROOT: root,
    LIBRETUNITY_EDITION_PIN: head.generation + ":" + head.hash,
  }),
);
for (const base of ["/libretunity/", "/"]) {
  process.env["TZ"] = "Pacific/Honolulu";
  const snapshot = build(base);
  process.env["TZ"] = "Europe/Istanbul";
  assert.deepEqual(build(base), snapshot);
}
console.log(
  "Root and subpath builds byte-identical per base across two time zones",
);
