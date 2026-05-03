import { db, schema } from "@/db";
import { eq, asc } from "drizzle-orm";

export async function getAcademicYearData(academicYear: string) {
  const [people, weeks, blocks, faculty] = await Promise.all([
    db
      .select()
      .from(schema.people)
      .where(eq(schema.people.academicYear, academicYear))
      .orderBy(asc(schema.people.role), asc(schema.people.initials)),
    db
      .select()
      .from(schema.weeks)
      .where(eq(schema.weeks.academicYear, academicYear))
      .orderBy(asc(schema.weeks.weekNumber)),
    db.select().from(schema.blocks),
    db.select().from(schema.facultyAssignments),
  ]);

  const blocksForYear = blocks.filter((b) =>
    weeks.some((w) => w.id === b.weekId),
  );
  const facultyForYear = faculty.filter((f) =>
    weeks.some((w) => w.id === f.weekId),
  );

  return { people, weeks, blocks: blocksForYear, facultyAssignments: facultyForYear };
}

export async function listAcademicYears(): Promise<string[]> {
  const rows = await db
    .selectDistinct({ academicYear: schema.weeks.academicYear })
    .from(schema.weeks);
  return rows.map((r) => r.academicYear).sort();
}
