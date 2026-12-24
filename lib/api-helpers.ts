import { NextResponse } from "next/server";
import type { Db } from "mongodb";
import { getDb, isMongoConfigured, MONGODB_DB_NAME } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seed";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export async function getReadyDb(): Promise<
  { ok: true; db: Db } | { ok: false; response: NextResponse }
> {
  if (!isMongoConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          configured: false,
          database: MONGODB_DB_NAME,
          error:
            "MONGODB_URI is not configured yet. Add your MongoDB Atlas connection string to .env.local.",
        },
        { status: 503 },
      ),
    };
  }

  try {
    const db = await getDb();
    await ensureSeeded(db);
    return { ok: true, db };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Database connection failed";
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, configured: true, error: message },
        { status: 500 },
      ),
    };
  }
}
