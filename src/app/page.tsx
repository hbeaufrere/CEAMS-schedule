import Link from "next/link";
import { getAcademicYearData, listAcademicYears } from "@/lib/queries";
import { CalendarGrid } from "@/components/CalendarGrid";
import { RulesPanel } from "@/components/RulesPanel";
import { validate } from "@/lib/rules";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const params = await searchParams;
  const years = await listAcademicYears();
  const year = params.year ?? years[0] ?? "2025-2026";
  const data = await getAcademicYearData(year);
  const violations = validate(
    data.people.map((p) => ({
      id: p.id,
      initials: p.initials,
      name: p.name,
      role: p.role,
      fteClinicPct: p.fteClinicPct,
      residentYear: p.residentYear,
    })),
    data.blocks.map((b) => ({ weekId: b.weekId, personId: b.personId, type: b.type })),
  );

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 bg-white px-6 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">CEAMS Schedule</h1>
          <p className="text-xs text-slate-500">Academic year {year}</p>
        </div>
        <nav className="flex items-center gap-2 text-sm">
          {years.map((y) => (
            <Link
              key={y}
              href={`/?year=${y}`}
              className={`px-2 py-1 rounded ${y === year ? "bg-slate-900 text-white" : "hover:bg-slate-100"}`}
            >
              {y}
            </Link>
          ))}
          <Link href="/requests" className="px-2 py-1 rounded hover:bg-slate-100">
            Change requests
          </Link>
          <Link href="/people" className="px-2 py-1 rounded hover:bg-slate-100">
            People
          </Link>
        </nav>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row gap-4 p-4">
        <section className="flex-1 min-w-0">
          <CalendarGrid
            people={data.people}
            weeks={data.weeks}
            blocks={data.blocks}
            facultyAssignments={data.facultyAssignments}
          />
        </section>
        <aside className="lg:w-80 shrink-0 space-y-4">
          <RulesPanel violations={violations} people={data.people} blocks={data.blocks} />
        </aside>
      </main>
    </div>
  );
}
