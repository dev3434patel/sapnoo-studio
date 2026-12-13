import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { readState } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const jar = await cookies();
  if (!(await verifySession(jar.get(SESSION_COOKIE)?.value))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    return NextResponse.json(await readState(), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("read failed", e);
    return NextResponse.json({ error: "storage error" }, { status: 502 });
  }
}
