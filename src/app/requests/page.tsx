import Link from "next/link";
import { db, schema } from "@/db";
import { desc } from "drizzle-orm";
import { ChangeRequestForm } from "@/components/ChangeRequestForm";
import { DecideButtons } from "@/components/DecideButtons";

export const dynamic = "force-dynamic";

export default async function RequestsPage() {
  const [requests, people, weeks] = await Promise.all([
    db.select().from(schema.changeRequests).orderBy(desc(schema.changeRequests.createdAt)),
    db.select().from(schema.people),
    db.select().from(schema.weeks),
  ]);

  const peopleById = new Map(people.map((p) => [p.id, p]));
  const weekById = new Map(weeks.map((w) => [w.id, w]));

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 bg-white px-6 py-3 flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Change requests</h1>
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← back to schedule
        </Link>
      </header>
      <main className="flex-1 p-4 grid lg:grid-cols-2 gap-4">
        <section className="bg-white border border-slate-200 rounded p-4">
          <h2 className="font-semibold mb-3">New request</h2>
          <ChangeRequestForm people={people} weeks={weeks} />
        </section>
        <section className="bg-white border border-slate-200 rounded p-4">
          <h2 className="font-semibold mb-3">All requests ({requests.length})</h2>
          <ul className="space-y-2 text-sm">
            {requests.length === 0 && <li className="text-slate-500">No requests yet.</li>}
            {requests.map((r) => {
              const p = peopleById.get(r.personId);
              const w = weekById.get(r.weekId);
              const payload = JSON.parse(r.payload || "{}");
              return (
                <li key={r.id} className="border border-slate-200 rounded p-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">
                      {p?.name ?? r.personId} — week {w?.weekNumber ?? r.weekId} ({w?.startDate ?? "?"})
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded ${
                        r.status === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : r.status === "rejected"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    by {r.requestedBy} · {r.changeType}
                    {payload.newType ? ` → ${payload.newType}` : ""}
                  </div>
                  {r.reason && <p className="text-xs mt-1 italic">"{r.reason}"</p>}
                  {r.status === "pending" && <DecideButtons id={r.id} />}
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
