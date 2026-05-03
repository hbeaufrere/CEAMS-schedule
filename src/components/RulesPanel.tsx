"use client";

import Link from "next/link";
import type { schema } from "@/db";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { summarizePerson, type RuleViolation } from "@/lib/rules";
import { BLOCK_META } from "@/lib/blockTypes";

type Person = typeof schema.people.$inferSelect;
type Block = typeof schema.blocks.$inferSelect;

const SEV_COLOR: Record<RuleViolation["severity"], string> = {
  error: "bg-red-100 text-red-900 border-red-300",
  warn: "bg-amber-100 text-amber-900 border-amber-300",
  info: "bg-slate-100 text-slate-700 border-slate-300",
};

export function RulesPanel({
  violations,
  people,
  blocks,
}: {
  violations: RuleViolation[];
  people: Person[];
  blocks: Block[];
}) {
  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded p-3">
        <h2 className="font-semibold text-sm mb-2">Per-person summary</h2>
        <ul className="space-y-2 text-xs">
          {people.map((p) => {
            const s = summarizePerson(
              blocks.map((b) => ({ weekId: b.weekId, personId: b.personId, type: b.type })),
              p.id,
            );
            return (
              <li key={p.id} className="border border-slate-200 rounded p-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold">{p.name}</span>{" "}
                    <span className="text-slate-500">
                      {p.role}
                      {p.residentYear ? ` y${p.residentYear}` : ""}
                      {p.fteClinicPct ? ` ${p.fteClinicPct}%` : ""}
                    </span>
                  </div>
                  <Link
                    href={`/api/export/${encodeURIComponent(p.id)}`}
                    className="text-blue-600 hover:underline"
                  >
                    .ics
                  </Link>
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {Object.entries(s)
                    .filter(([, v]) => v > 0)
                    .map(([k, v]) => (
                      <span
                        key={k}
                        className={`px-1.5 py-0.5 rounded ${BLOCK_META[k as keyof typeof BLOCK_META]?.color ?? "bg-slate-100"}`}
                      >
                        {k === "clinic" ? "clinic" : BLOCK_META[k as keyof typeof BLOCK_META]?.short || k}: {v}
                      </span>
                    ))}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="bg-white border border-slate-200 rounded p-3">
        <h2 className="font-semibold text-sm mb-2">Rule check ({violations.length})</h2>
        {violations.length === 0 ? (
          <p className="text-xs text-emerald-700">All rules satisfied.</p>
        ) : (
          <ul className="space-y-1 text-xs">
            {violations.map((v, i) => (
              <li key={i} className={`border rounded px-2 py-1 ${SEV_COLOR[v.severity]}`}>
                <span className="font-semibold">{v.personLabel}:</span> {v.message}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded p-3 text-xs space-y-2">
        <h2 className="font-semibold text-sm">Legend</h2>
        <div className="grid grid-cols-2 gap-1">
          {Object.values(BLOCK_META)
            .filter((m) => m.type !== "empty")
            .map((m) => (
              <div key={m.type} className={`flex items-center gap-1 px-1 py-0.5 rounded ${m.color}`}>
                <span className="font-mono text-[10px]">{m.short}</span>
                <span>{m.label}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
