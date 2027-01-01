import { exportDraft } from "../src/verification/intake.ts";
try {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > 65536) throw Error();
    parts.push(chunk);
  }
  const input = new TextDecoder("utf-8", { fatal: true }).decode(
    Buffer.concat(parts),
  );
  process.stdout.write(exportDraft(input));
} catch {
  console.error(
    "Invalid intake v1. Check UTF-8, 64 KiB limit and fields. / Geçersiz v1 önerisi. UTF-8, 64 KiB sınırı ve alanları denetle.",
  );
  process.exitCode = 1;
}
