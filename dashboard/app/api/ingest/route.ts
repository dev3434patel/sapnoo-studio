import { NextResponse } from "next/server";
import { checkIngestToken } from "@/lib/auth";
import { ingest, StorageMissing } from "@/lib/store";
import { IngestSchema } from "@/lib/types";

export const dynamic = "force-dynamic";

const MAX_BYTES = 256 * 1024;

/** Agents report here. Auth: `Authorization: Bearer $STUDIO_INGEST_TOKEN`. */
export async function POST(request: Request) {
  if (!(await checkIngestToken(request.headers.get("authorization")))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return NextResponse.json({ error: "payload too large" }, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "body must be JSON" }, { status: 400 });
  }
  const parsed = IngestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid body", issues: parsed.error.issues.slice(0, 10) }, { status: 422 });
  }
  try {
    return NextResponse.json(await ingest(parsed.data));
  } catch (e) {
    if (e instanceof StorageMissing) return NextResponse.json({ error: e.message }, { status: 503 });
    console.error("ingest failed", e);
    return NextResponse.json({ error: "storage error" }, { status: 502 });
  }
}
