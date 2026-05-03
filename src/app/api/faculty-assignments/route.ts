import { NextResponse } from "next/server";
import { db, schema } from "@/db";
import { and, eq } from "drizzle-orm";

const SLOTS = ["primary", "referral", "er", "faculty_on_call", "resident_on_call", "faculty_away"] as const;

export async function PUT(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.weekId !== "string" || typeof body.slot !== "string") {
    return new NextResponse("weekId and slot required", { status: 400 });
  }
  const { weekId, slot, value } = body as { weekId: string; slot: string; value: string };
  if (!SLOTS.includes(slot as (typeof SLOTS)[number])) {
    return new NextResponse(`invalid slot: ${slot}`, { status: 400 });
  }

  if (!value) {
    await db
      .delete(schema.facultyAssignments)
      .where(
        and(
          eq(schema.facultyAssignments.weekId, weekId),
          eq(schema.facultyAssignments.slot, slot as (typeof SLOTS)[number]),
        ),
      );
    return NextResponse.json({ ok: true, deleted: true });
  }

  const id = `${weekId}:${slot}`;
  const existing = await db
    .select()
    .from(schema.facultyAssignments)
    .where(
      and(
        eq(schema.facultyAssignments.weekId, weekId),
        eq(schema.facultyAssignments.slot, slot as (typeof SLOTS)[number]),
      ),
    )
    .limit(1);

  if (existing.length) {
    await db.update(schema.facultyAssignments).set({ value }).where(eq(schema.facultyAssignments.id, existing[0].id));
  } else {
    await db.insert(schema.facultyAssignments).values({
      id,
      weekId,
      slot: slot as (typeof SLOTS)[number],
      value,
    });
  }
  return NextResponse.json({ ok: true });
}
