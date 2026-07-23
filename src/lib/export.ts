import type { Injection } from "@/hooks/useInjections";
import type { Protocol } from "@/hooks/useProtocols";
import { formatExportDate } from "@/lib/format";

export const EXPORT_VERSION = 1;

const isoOrNull = (date?: Date | null) => (date ? date.toISOString() : null);

export function buildExportJson(
  protocols: Protocol[],
  injections: Injection[],
): string {
  return JSON.stringify(
    {
      app: "DeepShot",
      version: EXPORT_VERSION,
      protocols: protocols.map((p) => ({
        id: p.id,
        name: p.name,
        startDate: isoOrNull(p.startDate),
        endDate: isoOrNull(p.endDate),
        intervalDays: p.intervalDays,
        doseMl: p.doseMl,
        concentrationMgPerMl: p.concentrationMgPerMl,
        isActive: p.isActive,
        themeKey: p.themeKey ?? null,
        notes: p.notes ?? "",
        isTrashed: p.isTrashed ?? false,
      })),
      injections: injections.map((i) => ({
        id: i.id,
        protocolId: i.protocolId,
        date: isoOrNull(i.date),
        doseMl: i.doseMl,
        concentrationMgPerMl: i.concentrationMgPerMl,
        doseMg: i.doseMg,
        notes: i.notes ?? "",
        isTrashed: i.isTrashed ?? false,
      })),
    },
    null,
    2,
  );
}

// RFC 4180: quote fields containing commas, quotes, or newlines; double
// embedded quotes. CRLF record separators.
export const csvField = (value: unknown): string => {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
};

const csv = (rows: unknown[][]): string =>
  rows.map((row) => row.map(csvField).join(",")).join("\r\n") + "\r\n";

export function buildProtocolsCsv(protocols: Protocol[]): string {
  return csv([
    [
      "name",
      "startDate",
      "endDate",
      "intervalDays",
      "doseMl",
      "concentrationMgPerMl",
      "mgPerInjection",
      "isActive",
      "isTrashed",
      "notes",
    ],
    ...protocols.map((p) => [
      p.name,
      formatExportDate(p.startDate),
      p.endDate ? formatExportDate(p.endDate) : "",
      p.intervalDays,
      p.doseMl,
      p.concentrationMgPerMl,
      p.doseMl * p.concentrationMgPerMl,
      p.isActive,
      p.isTrashed ?? false,
      p.notes ?? "",
    ]),
  ]);
}

export function buildInjectionsCsv(
  injections: Injection[],
  protocolNames: Map<string, string>,
): string {
  return csv([
    [
      "date",
      "protocol",
      "doseMl",
      "concentrationMgPerMl",
      "doseMg",
      "isTrashed",
      "notes",
    ],
    ...injections.map((i) => [
      formatExportDate(i.date),
      protocolNames.get(i.protocolId) ?? i.protocolId,
      i.doseMl,
      i.concentrationMgPerMl,
      i.doseMg,
      i.isTrashed ?? false,
      i.notes ?? "",
    ]),
  ]);
}

export function downloadFile(
  filename: string,
  content: string,
  mime: string,
) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.download = filename;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}
