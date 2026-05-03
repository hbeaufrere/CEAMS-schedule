"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { schema } from "@/db";
import { BLOCK_TYPES } from "@/db/schema";
import { BLOCK_META } from "@/lib/blockTypes";

type Person = typeof schema.people.$inferSelect;
type Week = typeof schema.weeks.$inferSelect;

export function ChangeRequestForm({ people, weeks }: { people: Person[]; weeks: Week[] }) {
  const router = useRouter();
  const [requestedBy, setRequestedBy] = useState("");
  const [personId, setPersonId] = useState(people[0]?.id ?? "");
  const [weekId, setWeekId] = useState(weeks[0]?.id ?? "");
  const [newType, setNewType] = useState<(typeof BLOCK_TYPES)[number]>("vacation");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const r = await fetch("/api/change-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requestedBy,
        personId,
        weekId,
        changeType: "set_type",
        payload: { newType },
        reason,
      }),
    });
    setSubmitting(false);
    if (!r.ok) {
      alert("Failed: " + (await r.text()));
      return;
    }
    setReason("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <label className="block">
        Your name
        <input
          required
          value={requestedBy}
          onChange={(e) => setRequestedBy(e.target.value)}
          className="block w-full border border-slate-300 rounded px-2 py-1 mt-1"
        />
      </label>
      <label className="block">
        Person
        <select
          value={personId}
          onChange={(e) => setPersonId(e.target.value)}
          className="block w-full border border-slate-300 rounded px-2 py-1 mt-1"
        >
          {people.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.role})
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        Week
        <select
          value={weekId}
          onChange={(e) => setWeekId(e.target.value)}
          className="block w-full border border-slate-300 rounded px-2 py-1 mt-1"
        >
          {weeks.map((w) => (
            <option key={w.id} value={w.id}>
              W{w.weekNumber} — {w.startDate}
              {w.notes ? ` (${w.notes})` : ""}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        Change to
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value as (typeof BLOCK_TYPES)[number])}
          className="block w-full border border-slate-300 rounded px-2 py-1 mt-1"
        >
          {BLOCK_TYPES.map((t) => (
            <option key={t} value={t}>
              {BLOCK_META[t].label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        Reason
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          className="block w-full border border-slate-300 rounded px-2 py-1 mt-1"
        />
      </label>
      <button
        type="submit"
        disabled={submitting}
        className="bg-slate-900 text-white px-3 py-1.5 rounded text-sm disabled:opacity-50"
      >
        {submitting ? "Submitting…" : "Submit request"}
      </button>
    </form>
  );
}
