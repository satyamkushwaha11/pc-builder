import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

const schema = z.object({
  tier: z.string().default("balanced"),
  componentIds: z.array(z.string()).min(1),
  peripheralIds: z.array(z.string()).default([]),
  budget: z.number().int().positive().optional(),
  aesthetic: z.string().default("neutral"),
  purposes: z.array(z.string()).default([]),
  totalPrice: z.number().int().nonnegative().default(0),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request", issues: parsed.error.issues }, { status: 400 });
  }
  const d = parsed.data;
  const allIds = [...new Set([...d.componentIds, ...d.peripheralIds])];

  const build = await prisma.build.create({
    data: {
      tier: d.tier,
      totalPrice: d.totalPrice,
      budget: d.budget,
      aesthetic: d.aesthetic,
      purpose: d.purposes[0] ?? "general",
      purposes: d.purposes as Prisma.InputJsonValue,
      parts: { create: allIds.map((componentId) => ({ componentId })) },
    },
  });

  return NextResponse.json({ shareId: build.shareId });
}
