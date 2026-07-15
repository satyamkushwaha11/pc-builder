import { NextResponse } from "next/server";
import { getAI } from "@/lib/ai";

export const runtime = "nodejs";

// Natural-language build box → structured request. Uses the AI layer (heuristic
// MockProvider today; a real LLM when AI_PROVIDER is configured).
export async function POST(req: Request) {
  let text = "";
  try {
    ({ text } = await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "Provide a `text` string" }, { status: 400 });
  }
  const parsed = await getAI().parseBuildRequest(text);
  return NextResponse.json(parsed);
}
