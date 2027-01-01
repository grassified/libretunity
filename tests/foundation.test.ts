import { catalog } from "../src/publishing/demo.ts";
import { replaceOutput } from "../scripts/build.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  readFileSync,
  cpSync,
  linkSync,
  existsSync,
  openSync,
  closeSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  symlinkSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { discover } from "../src/discovery/catalog.ts";
import { locales, parse } from "../src/domain/contracts.ts";
import { index } from "../src/discovery/index.ts";
import { verifyDemo } from "../src/verification/demo.ts";
import { exportDraft } from "../src/verification/intake.ts";
import { checkAssets, localText, validateAsset } from "../src/io/local.ts";
import { tokens } from "../src/ui/theme.ts";
const fixture = (name: string) =>
  localText("fixtures/synthetic/" + name + ".yaml");
const source = fixture("source"),
  demo = fixture("demo-robotics"),
  intake = fixture("intake");

test("untrusted YAML cannot widen the JSON input profile", () => {
  for (const value of [
    "!!str text",
    "&x text",
    "'   '",
    '"\\u202Eabc"',
    '"\\u0000"',
    "[".repeat(16) + "1" + "]".repeat(16),
    "[" + "a,".repeat(2001) + "]",
  ])
    assert.throws(
      () => parse("intake", intake.replace(/^text:.*/m, "text: " + value)),
      /Unsupported YAML/,
    );
  for (const key of ["__proto__", "constructor", "prototype", "<<", "url"])
    assert.throws(() => parse("intake", intake + key + ": x"));
  assert.throws(() => parse("intake", "%YAML 1.1\n---\n" + intake));
  assert.throws(
    () => parse("intake", intake + "#" + "ş".repeat(32768)),
    /too large/,
  );
});
test("reject malformed authorities, unsafe paths and noncanonical network references", () => {
  for (const url of [
    "http://example.org",
    "https://.../",
    "https://127.1/",
    "https://localhost/",
    "https://bad-.org/",
    "https://example.org/\\x",
    "https://example.org/%0a",
    "https://example.org/%xx",
    "https://x@example.org/",
  ])
    assert.throws(() => parse("intake", intake.replace(/https:.*/, url)), url);
});
test("only create, optional edits and final approval are supported", () => {
  for (const [a, b] of [
    ["action: create", "action: cancel"],
    ["action: create", "action: approve"],
    ["action: create", "action: create, related: [demo-new]"],
    ["09:30:00", "10:00:01"],
    ["09:00:00", "10:00:01"],
    ["09:00:00", "23:59:60"],
    ["09:00:00Z", "09:00:00-00:00"],
    ["revision: 1", "revision: 2"],
  ] as const)
    assert.throws(() => verifyDemo(source, [demo.replace(a, b)]), b);
  const edited = demo
    .replaceAll("revision: 2", "revision: 3")
    .replace(
      "  - { revision: 3",
      '  - { revision: 2, at: "2026-12-29T09:45:00Z", action: edit }\n  - { revision: 3',
    );
  assert.equal(verifyDemo(source, [edited])[0]?.revision, 3);
});
test("reject unrepresented nested claims, unknown pointers and wrong precision", () => {
  for (const [a, b] of [
    ["locale: tr,", "locale: tr, description: private,"],
    ["name: Example Lab", "name: Example Lab, url: https://example.org"],
    ["precision: day", "zone: Europe/Istanbul, precision: day"],
    ["precision: day", "zone: Fake/Here, precision: day"],
    ["/status]", "/status, /fee]"],
    ["/status]", "/fee]"],
    ["basis: human", "basis: human\n    span: { start: 8, end: 1 }"],
    ["2027-02-14", "0000-02-14"],
    ["scheduled", "postponed"],
  ] as const)
    assert.throws(() => verifyDemo(source, [demo.replace(a, b)]), b);
});
test("source claims cannot enable, authorize or redirect a demo", () => {
  for (const [a, b] of [
    ["unresolved", "licensed"],
    ["pending", "checked"],
    ["html", "custom"],
    ["example.org", "example.net"],
    ["Europe/Istanbul", "Invalid/Here"],
  ] as const)
    assert.throws(() => verifyDemo(source.replace(a, b), [demo]));
});
test("draft round trip preserves an assertion without promotion", () => {
  for (const input of [
    intake,
    intake.replace("false", "true"),
    intake.replace(/^url:.*\n/m, ""),
  ]) {
    assert.deepEqual(
      parse("intake", exportDraft(input)),
      parse("intake", input),
    );
    assert.throws(() => verifyDemo(source, [exportDraft(input)]));
  }
  assert.throws(() => exportDraft(intake + "review: { state: approved }"));
});
// File descriptors also work on hosts where child-process pipes are restricted.
function runNode(args: string[], input: Buffer, env = process.env) {
  const root = mkdtempSync(join(tmpdir(), "libretunity-cli-"));
  const fds: number[] = [];
  try {
    writeFileSync(join(root, "in"), input);
    for (const file of ["in", "out", "err"])
      fds.push(openSync(join(root, file), file === "in" ? "r" : "w"));
    const result = spawnSync(process.execPath, args, { env, stdio: fds });
    if (result.error) throw result.error;
    return {
      status: result.status,
      stdout: readFileSync(join(root, "out"), "utf8"),
      stderr: readFileSync(join(root, "err"), "utf8"),
    };
  } finally {
    fds.forEach((fd) => closeSync(fd));
    rmSync(root, { recursive: true, force: true });
  }
}
test("draft CLI exports a re-importable intake without an approval", () => {
  const r = runNode(["scripts/draft.ts"], Buffer.from(intake));
  assert.equal(r.status, 0);
  assert.equal(r.stderr, "");
  assert.deepEqual(parse("intake", r.stdout), parse("intake", intake));
});
test("draft CLI rejects invalid bytes and private errors without echoing input", () => {
  for (const input of [
    Buffer.from([255]),
    Buffer.alloc(65537),
    Buffer.from(intake + "review: PRIVATE-SENTINEL"),
  ]) {
    const r = runNode(["scripts/draft.ts"], input);
    assert.match(r.stderr, /Invalid intake v1/);
    assert.equal(r.status, 1);
    assert.equal(r.stdout, "");
    assert.doesNotMatch(r.stderr, /PRIVATE-SENTINEL/);
  }
});
test("source and theme references resolve in the synthetic collection", () => {
  const community = parse("community", fixture("community"));
  assert.equal(community.theme, parse("theme", fixture("theme")).id);
  assert.ok(tokens(fixture("theme")));
  assert.deepEqual(community.filter?.sources, [parse("source", source).id]);
});
test("locale collation, date and stable ID ordering leave input intact", () => {
  const base = verifyDemo(source, [demo])[0]!;
  const items = ["İz", "Is", "Is"].map((s, i) => ({
    ...base,
    id: "demo-" + (3 - i),
    title: { tr: s, en: s },
  }));
  assert.deepEqual(
    index(items, "tr").map((i) => i.id),
    ["demo-1", "demo-2", "demo-3"],
  );
  assert.equal(items[0]?.id, "demo-3");
  const rows = [{ ...base, day: "2027-02-15" }, base];
  assert.equal(index(rows, "en")[0], base);
});
test("public assets, file bounds and directory links fail closed", () => {
  checkAssets();
  const root = mkdtempSync(join(tmpdir(), "libretunity-"));
  try {
    cpSync("public", join(root, "public"), { recursive: true });
    checkAssets(root);
    writeFileSync(join(root, "public/extra"), "private");
    assert.throws(() => checkAssets(root));
    writeFileSync(join(root, "large"), "a".repeat(65537));
    assert.throws(() => localText("large", root));
    assert.throws(() => localText("../outside", root));
    symlinkSync(resolve(root, "public"), join(root, "link"), "junction");
    assert.throws(
      () => localText("link/assets/voice-nav-light.svg", root),
      /Linked/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
test("lockfile contains only integrity-pinned registry packages", () => {
  const lock = JSON.parse(readFileSync("package-lock.json", "utf8")) as {
    packages: Record<
      string,
      { resolved: string; integrity: string; license: string }
    >;
  };
  for (const [name, p] of Object.entries(lock.packages)) {
    if (!name) continue;
    assert.ok(p.license, name);
    assert.match(p.resolved, /^https:\/\/registry\.npmjs\.org\//);
    assert.match(p.integrity, /^sha512-/);
  }
});
test("deployment examples point to static output with directory indexes", () => {
  const config = JSON.parse(localText("examples/wrangler.json"));
  assert.equal(resolve("examples", config.assets.directory), resolve("dist"));
  assert.equal(config.assets.html_handling, "auto-trailing-slash");
  assert.equal(config.assets.not_found_handling, "none");
  assert.ok(!("main" in config));
  assert.match(
    localText("examples/Caddyfile"),
    /root \* \.\/dist\s+file_server/,
  );
  assert.match(
    localText("examples/nginx.conf"),
    /root \/srv\/libretunity\/dist;\s+index index.html;/,
  );
});
test("invalid mount points are rejected before producing pages", () => {
  const result = runNode(["scripts/astro.ts", "build"], Buffer.alloc(0), {
    ...process.env,
    LIBRETUNITY_BASE: "/../outside/",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr + result.stdout, /Invalid LIBRETUNITY_BASE/);
});
test("the public projection omits private history, locator and raw claims", () => {
  const item = verifyDemo(source, [
    demo.replace("Synthetic notice, paragraph 1", "PRIVATE-SENTINEL"),
  ])[0]!;
  assert.deepEqual(Object.keys(item).sort(), [
    "categories",
    "day",
    "id",
    "notApplicable",
    "organizer",
    "review",
    "revision",
    "source",
    "teamRequired",
    "title",
  ]);
  assert.equal(item.organizer, "Example Lab");
  assert.deepEqual(item.categories, ["robotics"]);
  assert.deepEqual(item.source, {
    id: "demo-source",
    url: "https://example.org/news/robot",
  });
  assert.deepEqual(item.review, {
    state: "approved",
    at: "2026-12-29T10:00:00Z",
  });
  assert.deepEqual(Object.keys(item.title).sort(), ["en", "tr"]);
  assert.doesNotMatch(
    JSON.stringify(item),
    /PRIVATE-SENTINEL|ev-demo|history|evidence/,
  );
});
test("failed, incomplete or unexpected renders keep the last output", () => {
  const root = mkdtempSync(join(tmpdir(), "libretunity-build-"));
  try {
    cpSync("public", join(root, "public"), { recursive: true });
    mkdirSync(join(root, "dist"));
    writeFileSync(join(root, "dist/index.html"), "previous");
    for (const scenario of ["failure", "incomplete", "extra"]) {
      assert.throws(
        () =>
          replaceOutput(root, (dir) => {
            mkdirSync(dir);
            writeFileSync(join(dir, "index.html"), "new");
            if (scenario === "failure") throw Error("Render stopped");
            if (scenario === "extra")
              writeFileSync(join(dir, "private.txt"), "private");
          }),
        /Render stopped|Incomplete static|Unexpected static/,
      );
      assert.equal(localText("dist/index.html", root), "previous");
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("assets reject active or substituted artwork, wrong formats, traversal and oversize input", () => {
  const file = "assets/voice-nav-light.svg",
    valid = localText("public/" + file);
  for (const payload of [
    "<script/>",
    '<use href="https://example.org"/>',
    "<style/>",
    "<!--hidden-->",
  ]) {
    assert.throws(
      () =>
        validateAsset(
          file,
          Buffer.from(valid.replace("</svg>", payload + "</svg>")),
        ),
      /Unsafe SVG/,
    );
  }
  assert.throws(
    () =>
      validateAsset(
        file,
        Buffer.from(valid.replace("<path", '<path onload="x"')),
      ),
    /Unsafe SVG/,
  );
  assert.throws(
    () => validateAsset(file, Buffer.from(valid.replace("#123E48", "#123456"))),
    /Unreviewed/,
  );
  assert.throws(
    () => validateAsset("assets/../voice-nav-light.svg", Buffer.from(valid)),
    /path/,
  );
  assert.throws(
    () => validateAsset("assets/latin.woff2", Buffer.alloc(50)),
    /WOFF2/,
  );
  assert.throws(() => validateAsset(file, Buffer.alloc(65537)), /size/);
});
const pageDirectories = [
  "",
  ...locales.flatMap((locale) => [
    "demo/" + locale,
    ...discover.items.map(({ id }) => "demo/" + locale + "/" + id),
  ]),
];

test("missing or substituted assets fail without replacing a previous build", () => {
  const root = mkdtempSync(join(tmpdir(), "assets-"));
  try {
    cpSync("public", join(root, "public"), { recursive: true });
    mkdirSync(join(root, "dist"));
    writeFileSync(join(root, "dist/index.html"), "previous");
    assert.throws(
      () =>
        replaceOutput(root, (dir) => {
          cpSync("public", dir, { recursive: true });
          for (const path of pageDirectories) {
            mkdirSync(join(dir, path), { recursive: true });
            writeFileSync(join(dir, path, "index.html"), "page");
          }
          writeFileSync(join(dir, "demo/catalog-v1.json"), "{}");
          writeFileSync(
            join(dir, "demo/discover-v1.json"),
            JSON.stringify(discover),
          );
          writeFileSync(join(dir, "assets/voice-nav-light.svg"), "<svg/>");
        }),
      /Unsafe SVG/,
    );
    assert.equal(localText("dist/index.html", root), "previous");
    rmSync(join(root, "public/assets/voice-nav-light.svg"));
    assert.throws(() => checkAssets(root), /Missing/);
    symlinkSync(
      resolve("public/assets"),
      join(root, "public/assets/voice-nav-light.svg"),
      "junction",
    );
    assert.throws(() => checkAssets(root), /link/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("numeric fields require exact unsigned decimal integers", () => {
  for (const value of ["2.00000000000000001", "0x2", "2e0", "02", "+2"]) {
    assert.throws(
      () =>
        verifyDemo(source, [demo.replace("revision: 2", "revision: " + value)]),
      /Unsupported YAML/,
    );
  }
  assert.throws(() =>
    parse("intake", intake.replace("version: 1", "version: 0x1")),
  );
});

test("the demo refuses unlocalized categories and extra policy assertions", () => {
  for (const categories of ["training", "robotics, unknown"])
    assert.throws(
      () =>
        verifyDemo(source, [
          demo.replace("[robotics]", "[" + categories + "]"),
        ]),
      /Unsupported demo/,
    );
  for (const claim of [
    'checkedAt: "2027-01-01T01:00:00Z"',
    "terms: https://example.org/terms",
  ])
    assert.throws(
      () => verifyDemo(source + "  " + claim + "\n", [demo]),
      /disabled synthetic/,
    );
});

test("concurrent or stale writer locks block replacement, even on first build", () => {
  const root = mkdtempSync(join(tmpdir(), "writer-"));
  try {
    cpSync("public", join(root, "public"), { recursive: true });
    assert.throws(
      () => replaceOutput(root, () => replaceOutput(root, () => assert.fail())),
      /build.lock/,
    );
    assert.ok(!existsSync(join(root, "dist")));
    mkdirSync(join(root, ".astro/build.lock"));
    assert.throws(() => replaceOutput(root, () => assert.fail()), /build.lock/);
    assert.ok(existsSync(join(root, ".astro/build.lock")));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("reject malformed pages, wrong catalog, hard links and extra directories before swapping", () => {
  const root = mkdtempSync(join(tmpdir(), "stage-"));
  try {
    cpSync("public", join(root, "public"), { recursive: true });
    mkdirSync(join(root, "dist"));
    writeFileSync(join(root, "dist/index.html"), "previous");
    for (const fault of [
      "empty",
      "truncated",
      "wrong-language",
      "discover",
      "private",
      "json",
      "link",
      "extra",
    ]) {
      assert.throws(
        () =>
          replaceOutput(root, (dir) => {
            cpSync("public", dir, { recursive: true });
            for (const path of pageDirectories) {
              mkdirSync(join(dir, path), { recursive: true });
              const lang = path.includes("/en") ? "en" : "tr";
              writeFileSync(
                join(dir, path, "index.html"),
                '<!DOCTYPE html><html lang="' +
                  lang +
                  '"><body><main id="main">content</main></body></html>',
              );
            }
            writeFileSync(
              join(dir, "demo/catalog-v1.json"),
              fault === "json" ? "{}" : JSON.stringify(catalog),
            );
            writeFileSync(
              join(dir, "demo/discover-v1.json"),
              fault === "discover" ? "{}" : JSON.stringify(discover),
            );
            const home = join(dir, "index.html");
            if (fault === "private")
              writeFileSync(
                home,
                readFileSync(home, "utf8").replace(
                  "content",
                  "PRIVATE-SENTINEL",
                ),
              );
            if (fault === "empty") writeFileSync(home, "");
            if (fault === "truncated")
              writeFileSync(home, readFileSync(home, "utf8").slice(0, -20));
            if (fault === "wrong-language")
              cpSync(join(dir, "demo/en/index.html"), home);
            if (fault === "link") {
              rmSync(home);
              linkSync(join(root, "dist/index.html"), home);
            }
            if (fault === "extra") mkdirSync(join(dir, "unlisted"));
          }),
        fault === "discover"
          ? /Discover projection/
          : fault === "json"
            ? /catalog projection/
            : ["link", "extra"].includes(fault)
              ? /Unexpected static/
              : /Incomplete static page/,
      );
      assert.equal(localText("dist/index.html", root), "previous");
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("development deny list covers private, recovery and credential paths", async () => {
  const { default: config } = await import("../astro.config.ts");
  const { posix } = await import("node:path");
  const patterns = config.vite?.server?.fs?.deny;
  assert.ok(patterns);
  for (const path of [
    "/.local/sample.txt",
    "/.astro/stage-test/previous/index.html",
    "/credentials-test.txt",
    "/private/intake.yaml",
    "/docs/internal/sample.md",
    "/planning/sample.txt",
    "/drafts/sample.txt",
    "/dist/index.html",
  ]) {
    assert.ok(
      patterns.some((pattern) => posix.matchesGlob(path, pattern)),
      path,
    );
  }
});
