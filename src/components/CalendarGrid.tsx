"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { schema } from "@/db";
import { BLOCK_META } from "@/lib/blockTypes";
import { BLOCK_TYPES, type BlockType } from "@/db/schema";

type Person = typeof schema.people.$inferSelect;
type Week = typeof schema.weeks.$inferSelect;
type Block = typeof schema.blocks.$inferSelect;
type FacultyAssign = typeof schema.facultyAssignments.$inferSelect;

const FACULTY_SLOTS = [
  { key: "primary", label: "Primary Faculty" },
  { key: "referral", label: "Referral Faculty" },
  { key: "er", label: "ER" },
  { key: "faculty_on_call", label: "Faculty On Call" },
  { key: "resident_on_call", label: "Resident on Call" },
  { key: "faculty_away", label: "Faculty Away" },
] as const;

export function CalendarGrid({
  people,
  weeks,
  blocks,
  facultyAssignments,
}: {
  people: Person[];
  weeks: Week[];
  blocks: Block[];
  facultyAssignments: FacultyAssign[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);

  const residents = people.filter((p) => p.role === "resident" || p.role === "intern");

  const blockMap = useMemo(() => {
    const m = new Map<string, Block>();
    for (const b of blocks) m.set(`${b.weekId}:${b.personId}`, b);
    return m;
  }, [blocks]);

  const faMap = useMemo(() => {
    const m = new Map<string, FacultyAssign>();
    for (const f of facultyAssignments) m.set(`${f.weekId}:${f.slot}`, f);
    return m;
  }, [facultyAssignments]);

  async function setBlock(weekId: string, personId: string, type: BlockType | null) {
    const r = await fetch("/api/blocks", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekId, personId, type }),
    });
    if (!r.ok) {
      const e = await r.text();
      alert("Failed: " + e);
      return;
    }
    startTransition(() => router.refresh());
  }

  async function setFacultyAssignment(weekId: string, slot: string, value: string) {
    const r = await fetch("/api/faculty-assignments", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekId, slot, value }),
    });
    if (!r.ok) {
      const e = await r.text();
      alert("Failed: " + e);
      return;
    }
    startTransition(() => router.refresh());
  }

  return (
    <div className="overflow-auto border border-slate-200 rounded bg-white">
      <table className="border-collapse text-xs w-full">
        <thead className="sticky top-0 bg-slate-100 z-10">
          <tr>
            <th className="sticky left-0 bg-slate-100 border border-slate-300 px-2 py-1 text-left w-20">
              Week
            </th>
            <th className="border border-slate-300 px-2 py-1 text-left w-24">Begin</th>
            <th className="border border-slate-300 px-2 py-1 text-left w-40">Notes</th>
            {FACULTY_SLOTS.map((s) => (
              <th key={s.key} className="border border-slate-300 px-2 py-1 text-left w-28">
                {s.label}
              </th>
            ))}
            {residents.map((r) => (
              <th
                key={r.id}
                className="border border-slate-300 px-2 py-1 text-center w-28"
                title={`Year ${r.residentYear ?? "-"}`}
              >
                {r.initials}
                {r.residentYear ? <span className="ml-1 text-slate-500">y{r.residentYear}</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((w) => (
            <tr key={w.id} className="hover:bg-slate-50">
              <td className="sticky left-0 bg-white border border-slate-300 px-2 py-1 font-mono">
                {w.weekNumber}
              </td>
              <td className="border border-slate-300 px-2 py-1">{w.startDate}</td>
              <td className="border border-slate-300 px-2 py-1 text-slate-600">{w.notes ?? ""}</td>
              {FACULTY_SLOTS.map((s) => {
                const fa = faMap.get(`${w.id}:${s.key}`);
                const cellId = `fa:${w.id}:${s.key}`;
                return (
                  <td key={s.key} className="border border-slate-300 p-0">
                    {editingId === cellId ? (
                      <input
                        autoFocus
                        defaultValue={fa?.value ?? ""}
                        onBlur={(e) => {
                          setEditingId(null);
                          if (e.target.value !== (fa?.value ?? "")) {
                            setFacultyAssignment(w.id, s.key, e.target.value);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="w-full px-1 py-1 border-0 outline-2 outline-blue-500"
                      />
                    ) : (
                      <button
                        onClick={() => setEditingId(cellId)}
                        className="block w-full text-left px-2 py-1 hover:bg-slate-100"
                      >
                        {fa?.value ?? <span className="text-slate-300">·</span>}
                      </button>
                    )}
                  </td>
                );
              })}
              {residents.map((r) => {
                const b = blockMap.get(`${w.id}:${r.id}`);
                const meta = b ? BLOCK_META[b.type] : BLOCK_META.empty;
                const cellId = `b:${w.id}:${r.id}`;
                return (
                  <td key={r.id} className={`border border-slate-300 p-0 ${meta.color}`}>
                    {editingId === cellId ? (
                      <select
                        autoFocus
                        defaultValue={b?.type ?? ""}
                        onBlur={() => setEditingId(null)}
                        onChange={(e) => {
                          setEditingId(null);
                          const v = e.target.value;
                          setBlock(w.id, r.id, v ? (v as BlockType) : null);
                        }}
                        className="w-full px-1 py-1 border-0 outline-2 outline-blue-500 bg-white"
                      >
                        <option value="">— (clear)</option>
                        {BLOCK_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {BLOCK_META[t].label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <button
                        onClick={() => setEditingId(cellId)}
                        className="block w-full text-center px-2 py-1 font-medium"
                        title={meta.label}
                      >
                        {meta.short || <span className="text-slate-300">·</span>}
                      </button>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {pending && (
        <div className="absolute bottom-2 right-2 bg-slate-900 text-white text-xs px-2 py-1 rounded">
          saving…
        </div>
      )}
    </div>
  );
}
