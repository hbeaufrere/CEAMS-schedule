import { NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";

export async function GET() {
  const rows = await db.select().from(schema.changeRequests);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (
    !body ||
    typeof body.requestedBy !== "string" ||
    typeof body.weekId !== "string" ||
    typeof body.personId !== "string" ||
    typeof body.changeType !== "string"
  ) {
    return new NextResponse("missing fields", { status: 400 });
  }
  const id = randomUUID();
  await db.insert(schema.changeRequests).values({
    id,
    requestedBy: body.requestedBy,
    weekId: body.weekId,
    personId: body.personId,
    changeType: body.changeType,
    payload: JSON.stringify(body.payload ?? {}),
    reason: body.reason ?? null,
  });
  return NextResponse.json({ ok: true, id });
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.id !== "string" || !["approved", "rejected"].includes(body.status)) {
    return new NextResponse("id and status (approved|rejected) required", { status: 400 });
  }
  await db
    .update(schema.changeRequests)
    .set({
      status: body.status,
      decidedAt: new Date().toISOString(),
      decidedBy: body.decidedBy ?? null,
    })
    .where(eq(schema.changeRequests.id, body.id));

  // If approved and it's a set_type, apply it.
  if (body.status === "approved") {
    const [cr] = await db.select().from(schema.changeRequests).where(eq(schema.changeRequests.id, body.id));
    if (cr && cr.changeType === "set_type") {
      const payload = JSON.parse(cr.payload) as { newType?: string };
      if (payload.newType) {
        await fetch(new URL("/api/blocks", req.url), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ weekId: cr.weekId, personId: cr.personId, type: payload.newType }),
        });
      }
    }
  }
  return NextResponse.json({ ok: true });
}
