import { NextResponse } from "next/server";
import { getAllParts } from "@/lib/db";
import { recommend } from "@/lib/engine";
import { buildRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = buildRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.issues }, { status: 400 });
  }

  const parts = await getAllParts();
  const rec = recommend(parts, parsed.data);
  return NextResponse.json(rec);
}
