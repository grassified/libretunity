import { checkAssets } from "./src/io/local.ts";
import { defineConfig } from "astro/config";
checkAssets();
const base = process.env["LIBRETUNITY_BASE"] ?? "/";
if (!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(base))
  throw new Error("Invalid LIBRETUNITY_BASE");
export default defineConfig({
  base,
  output: "static",
  build: { inlineStylesheets: "always" },
  trailingSlash: "always",
  vite: {
    server: {
      fs: {
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem,key,p12,pfx,cer,der}",
          ".npmrc",
          ".yarnrc.yml",
          "**/.git/**",
          "**/{.local,.astro,dist,output,coverage,.wrangler,.netlify}/**",
          "**/credentials*",
          "**/*.{log,sqlite,sqlite3,db,bak,har,trace,zip,pdf}",
          "**/{planning,.tools,private,raw,submissions,review-state,drafts,evidence,captures,reviews}/**",
          "**/docs/internal/**",
          "**/libretunity-master-prompt-en.md",
        ],
      },
    },
  },
  devToolbar: { enabled: false },
});
