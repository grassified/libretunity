import { captureIdentity, readCapture } from "../domain/capture.ts";
import { parse, type Acquire, type Capture } from "../domain/contracts.ts";

const maxBytes = 65536;

// Offline manual intake only. The caller picks the source snapshot from its own
// registry; nothing in the submitted bytes can choose it. No fetch, no approval.
export const acquire: Acquire = ({
  bytes,
  sourceYaml,
  sourceType,
  retrieved,
  published,
  entryId,
}) => {
  const source = parse("source", sourceYaml);
  if (sourceType !== "manual")
    throw Error(
      "Yalnızca elle girdi desteklenir / Only manual intake is supported",
    );
  if (!bytes.byteLength || bytes.byteLength > maxBytes)
    throw Error(
      "Girdi boş veya 64 KiB üstünde / Input is empty or over 64 KiB",
    );
  let yaml: string;
  try {
    yaml = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw Error("Geçersiz UTF-8 / Invalid UTF-8");
  }
  const intake = parse("intake", yaml);
  if (!intake.url)
    throw Error("Kaynak bağlantısı eksik / Source link is missing");
  if (new URL(intake.url).origin !== new URL(source.url).origin)
    throw Error("Kaynak kökeni uyuşmuyor / Source origin does not match");

  const fields = {
    sourceId: source.id,
    sourceType,
    ...(entryId === undefined ? {} : { entryId }),
    url: intake.url,
    text: intake.text,
  };
  const capture: Capture = {
    version: 1,
    ...fields,
    ...captureIdentity(fields),
    retrieved,
    ...(published === undefined ? {} : { published }),
    locale: intake.locale,
    mediaType: "text/plain",
    provenance: "intentional",
    // Source policy and submitter claims never authorize acquisition.
    assertions: {
      acquisition: false,
      publicPermission: intake.publicPermission,
    },
    diagnostics: published === undefined ? ["missing-publication"] : [],
  };
  return [readCapture(JSON.stringify(capture), sourceYaml)];
};
