import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { buildIcs } from "@/lib/ics";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ personId: string }> },
) {
  const { personId } = await ctx.params;
  const [person] = await db.select().from(schema.people).where(eq(schema.people.id, personId)).limit(1);
  if (!person) return new Response("not found", { status: 404 });

  const blocks = await db.select().from(schema.blocks).where(eq(schema.blocks.personId, personId));
  const weeks = await db.select().from(schema.weeks).where(eq(schema.weeks.academicYear, person.academicYear));

  const ics = buildIcs(person, weeks, blocks);
  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="ceams-${person.initials.toLowerCase()}-${person.academicYear}.ics"`,
    },
  });
}
