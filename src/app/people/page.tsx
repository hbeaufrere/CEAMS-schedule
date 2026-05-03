import Link from "next/link";
import { db, schema } from "@/db";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function PeoplePage() {
  const people = await db
    .select()
    .from(schema.people)
    .orderBy(asc(schema.people.role), asc(schema.people.initials));

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 bg-white px-6 py-3 flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">People</h1>
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← back to schedule
        </Link>
      </header>
      <main className="flex-1 p-4">
        <table className="bg-white border border-slate-200 rounded text-sm">
          <thead className="bg-slate-100">
            <tr>
              <th className="text-left px-3 py-2 border-b border-slate-200">Initials</th>
              <th className="text-left px-3 py-2 border-b border-slate-200">Name</th>
              <th className="text-left px-3 py-2 border-b border-slate-200">Role</th>
              <th className="text-left px-3 py-2 border-b border-slate-200">Year</th>
              <th className="text-left px-3 py-2 border-b border-slate-200">FTE % clinic</th>
              <th className="text-left px-3 py-2 border-b border-slate-200">Academic year</th>
              <th className="text-left px-3 py-2 border-b border-slate-200">.ics</th>
            </tr>
          </thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id} className="border-b border-slate-100">
                <td className="px-3 py-2 font-mono">{p.initials}</td>
                <td className="px-3 py-2">{p.name}</td>
                <td className="px-3 py-2">{p.role}</td>
                <td className="px-3 py-2">{p.residentYear ?? "—"}</td>
                <td className="px-3 py-2">{p.fteClinicPct ?? "—"}</td>
                <td className="px-3 py-2">{p.academicYear}</td>
                <td className="px-3 py-2">
                  <Link
                    href={`/api/export/${encodeURIComponent(p.id)}`}
                    className="text-blue-600 hover:underline"
                  >
                    download
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs text-slate-500">
          Note: editing people (add new faculty XX, set FTE %, plan 2026-2027 cohort) is not yet
          built into the UI. Use the seed script or a future People editor.
        </p>
      </main>
    </div>
  );
}
