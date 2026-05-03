import { NextResponse } from "next/server";
import { db, schema } from "@/db";
import { and, eq } from "drizzle-orm";
import { BLOCK_TYPES } from "@/db/schema";

export async function PUT(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.weekId !== "string" || typeof body.personId !== "string") {
    return new NextResponse("weekId and personId required", { status: 400 });
  }
  const { weekId, personId, type, notes } = body as {
    weekId: string;
    personId: string;
    type: string | null;
    notes?: string | null;
  };
  if (type && !BLOCK_TYPES.includes(type as (typeof BLOCK_TYPES)[number])) {
    return new NextResponse(`invalid type: ${type}`, { status: 400 });
  }

  if (!type) {
    await db
      .delete(schema.blocks)
      .where(and(eq(schema.blocks.weekId, weekId), eq(schema.blocks.personId, personId)));
    return NextResponse.json({ ok: true, deleted: true });
  }

  const id = `${weekId}:${personId}`;
  const existing = await db
    .select()
    .from(schema.blocks)
    .where(and(eq(schema.blocks.weekId, weekId), eq(schema.blocks.personId, personId)))
    .limit(1);

  if (existing.length) {
    await db
      .update(schema.blocks)
      .set({ type: type as (typeof BLOCK_TYPES)[number], notes: notes ?? null })
      .where(eq(schema.blocks.id, existing[0].id));
  } else {
    await db.insert(schema.blocks).values({
      id,
      weekId,
      personId,
      type: type as (typeof BLOCK_TYPES)[number],
      notes: notes ?? null,
    });
  }
  return NextResponse.json({ ok: true });
}
