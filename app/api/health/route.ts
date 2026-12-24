import { NextResponse } from "next/server";
import { getDb, isMongoConfigured, MONGODB_DB_NAME } from "@/lib/mongodb";

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        configured: false,
        database: MONGODB_DB_NAME,
        error: "MONGODB_URI is not configured in .env.local",
      },
      { status: 503 },
    );
  }

  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    return NextResponse.json({
      ok: true,
      configured: true,
      connected: true,
      database: MONGODB_DB_NAME,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "MongoDB ping failed";
    return NextResponse.json(
      {
        ok: false,
        configured: true,
        connected: false,
        database: MONGODB_DB_NAME,
        error: message,
      },
      { status: 500 },
    );
  }
}
