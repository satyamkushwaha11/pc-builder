import { NextResponse } from "next/server";
import { getPeripherals } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const peripherals = await getPeripherals();
  return NextResponse.json({ peripherals });
}
