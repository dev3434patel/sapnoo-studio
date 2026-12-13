import { NextResponse } from "next/server";
import { configProblems } from "@/lib/auth";
import { backend } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Public. Says whether setup is complete, without revealing any value. */
export async function GET() {
  const missing = configProblems();
  const storage = backend()?.kind ?? "none";
  const ok = missing.length === 0 && storage === "redis";
  return NextResponse.json({ ok, storage, missing }, { status: ok ? 200 : 503 });
}
