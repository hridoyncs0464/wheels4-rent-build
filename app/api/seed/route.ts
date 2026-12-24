import { NextResponse } from "next/server";
import { getReadyDb } from "@/lib/api-helpers";
import { resetAndSeed } from "@/lib/seed";

export async function POST() {
  const ready = await getReadyDb();
  if (!ready.ok) return ready.response;

  const counts = await resetAndSeed(ready.db);
  return NextResponse.json({ ok: true, seeded: counts });
}
