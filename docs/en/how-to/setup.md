# Set up locally

On Linux, macOS or Windows select [Node.js 24.24.0](https://nodejs.org/en/blog/release/v24.24.0) from a matching archive or your existing version manager. [.nvmrc](../../../.nvmrc) supplies the pin. Activate Node first. For an npm mismatch run `npm install --prefix runtime --ignore-scripts --no-audit --no-fund npm@11.21.3` with the bundled npm in an empty user directory. Prepend `runtime/node_modules/.bin` to PATH for this session. Use `npm.cmd` if PowerShell script policy blocks the shim. No admin access or global install needed. Native validation beyond Linux x64 is pending.

Run from the [repository root](../../../README.md). First install needs npm registry access. Preserve the lockfile. On engine errors check both versions and PATH precedence. On native binding errors check OS and CPU architecture. Keep optional platform packages enabled.

```sh
node -v
npm -v
npm ci
npm run verify
```

`npm run validate` runs formatting checks, lint, types, docs and tests. `npm run verify` also compares repeated root and subpath builds byte for byte across two time zones and leaves root output. After installation `npm run build` works offline. Serve only `dist/`. Never copy dependencies from a different platform.

In a separate terminal run `npm run dev` for development or `npm run preview` after building. Open the printed loopback address. Stop a foreground server with Ctrl+C. Astro may start a background process for coding agents. Stop your own instance from the same checkout with `node scripts/astro.ts dev stop` or `node scripts/astro.ts preview stop`. These commands disable Astro telemetry within the process. Direct Astro calls and npm network requests are outside that control. [Toolchain](../reference/toolchain.md)
