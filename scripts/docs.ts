import { readdirSync, readFileSync } from "node:fs";
import { checkDocs } from "./documentation.ts";
const files = new Set<string>(),
  docs = new Map<string, string>();
function collect(dir: string) {
  for (const entry of readdirSync(dir || ".", { withFileTypes: true })) {
    const path = dir ? dir + "/" + entry.name : entry.name;
    if (entry.isSymbolicLink() && dir)
      throw Error("Unexpected link inside " + dir);
    if (entry.isDirectory()) {
      if (
        !dir &&
        ![
          "src",
          "config",
          "tests",
          "examples",
          "schemas",
          "scripts",
          "docs",
          "fixtures",
          "public",
          ".github",
        ].includes(path)
      )
        continue;
      if (path === "docs/internal") continue;
      collect(path);
    } else if (
      !entry.isFile() ||
      (!dir &&
        !/^(?:[A-Z-]+\.md|LICENSE|package(-lock)?\.json|astro\.config\.ts|tsconfig\.json|\.nvmrc)$/.test(
          path,
        ))
    )
      continue;
    files.add(path);
    if (path.endsWith(".md")) docs.set(path, readFileSync(path, "utf8"));
  }
}
collect("");
for (const name of [
  "README",
  "AGENTS",
  "CONTRIBUTING",
  "GOVERNANCE",
  "PRIVACY",
  "SECURITY",
  "AI-USAGE",
  "LICENSING",
]) {
  if (!docs.has(name + ".md")) throw Error("Missing " + name);
}
checkDocs(docs, files);
console.log(
  docs.size +
    " Markdown files checked. Review meaning in both languages manually.",
);
