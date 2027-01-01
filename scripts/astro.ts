// Set this before the CLI or its telemetry module is imported on any platform.
process.env["ASTRO_TELEMETRY_DISABLED"] = "1";
const cli = "../node_modules/astro/bin/astro.mjs";
await import(cli);
export {};
