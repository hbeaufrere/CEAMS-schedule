import { BLOCK_META } from "./blockTypes";
import type { schema } from "@/db";

type Block = typeof schema.blocks.$inferSelect;
type Week = typeof schema.weeks.$inferSelect;
type Person = typeof schema.people.$inferSelect;

function fmtDate(iso: string) {
  return iso.replaceAll("-", "");
}

function addDays(iso: string, days: number) {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function escape(s: string) {
  return s.replace(/[\\;,]/g, (m) => "\\" + m).replace(/\n/g, "\\n");
}

export function buildIcs(person: Person, weeks: Week[], blocks: Block[]) {
  const weekById = new Map(weeks.map((w) => [w.id, w]));
  const events: string[] = [];

  for (const b of blocks) {
    if (b.personId !== person.id) continue;
    const w = weekById.get(b.weekId);
    if (!w) continue;
    const meta = BLOCK_META[b.type];
    const start = fmtDate(w.startDate);
    const end = fmtDate(addDays(w.startDate, 7)); // ICS DTEND is exclusive
    events.push(
      [
        "BEGIN:VEVENT",
        `UID:${b.id}@ceams-schedule`,
        `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
        `DTSTART;VALUE=DATE:${start}`,
        `DTEND;VALUE=DATE:${end}`,
        `SUMMARY:${escape(meta.label)}${b.notes ? " — " + escape(b.notes) : ""}`,
        `DESCRIPTION:${escape(`CEAMS ${meta.label} for ${person.name}. Week ${w.weekNumber}.`)}`,
        "TRANSP:OPAQUE",
        "END:VEVENT",
      ].join("\r\n"),
    );
  }

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CEAMS//Schedule//EN",
    "CALSCALE:GREGORIAN",
    `X-WR-CALNAME:CEAMS — ${person.name}`,
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");
}
