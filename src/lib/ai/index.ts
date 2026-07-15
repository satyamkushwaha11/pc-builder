// ---------------------------------------------------------------------------
// Provider-agnostic AI layer.
//
// No AI provider is wired yet (you chose "decide later"). Everything below runs
// TODAY via a heuristic MockProvider — the natural-language build box, the build
// explanations, etc. all work without an API key. When you pick a provider,
// implement `AIProvider` with Claude/OpenAI/etc. and select it in `getAI()`.
//
// This same interface powers your two data jobs:
//   • fetchMarketPrices()  -> the "run AI once a day" price refresh
//   • fetchComponents()    -> ingest real parts + specs from the web (scale to 1000s)
// ---------------------------------------------------------------------------

import { USE_CASES, AESTHETICS, type UseCase, type Aesthetic, type Category } from "../types";

export interface ParsedBuildRequest {
  budget?: number; // INR
  useCases: UseCase[];
  aesthetic?: Aesthetic;
  minRamGb?: number;
  notes?: string;
}

// Shape a fetched/ingested component must arrive in (mirrors the seed schema).
export interface FetchedComponent {
  slug: string;
  category: Category;
  brand: string;
  name: string;
  price: number;
  perfScore: number;
  imageUrl?: string; // real product photo URL — a provider should fetch this so cards show real images
  aesthetic?: Aesthetic;
  socket?: string;
  formFactor?: string;
  memoryType?: string;
  powerDraw?: number;
  wattage?: number;
  lengthMm?: number;
  heightMm?: number;
  capacityGb?: number;
  speedMhz?: number;
  iface?: string;
  pcieGen?: number;
  tdpRating?: number;
  specs?: Record<string, unknown>;
}

export interface AIProvider {
  /** Natural language → structured build request. */
  parseBuildRequest(text: string): Promise<ParsedBuildRequest>;
  /** Plain-language explanation of a finished build. */
  explainBuild(input: { summary: string; question?: string }): Promise<string>;
  /** DAILY JOB: current market price (INR) per component. Keyed by slug. */
  fetchMarketPrices(items: { slug: string; name: string }[]): Promise<Record<string, number>>;
  /** INGESTION: fetch real components + specs from the web for a category. */
  fetchComponents(category: Category, query?: string): Promise<FetchedComponent[]>;
}

// --------------------------- Heuristic Mock provider ---------------------------
// Real, useful behaviour with zero network: keyword/number extraction. Good
// enough to demo the NL box; a real LLM will do far better on messy input.

const LAKH = 100000;

function parseBudget(text: string): number | undefined {
  const t = text.toLowerCase().replace(/,/g, "");
  // "1.5 lakh" / "1.5l"
  const lakh = t.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|l\b)/);
  if (lakh) return Math.round(parseFloat(lakh[1]) * LAKH);
  // "80k" / "80 k"
  const k = t.match(/(\d+(?:\.\d+)?)\s*k\b/);
  if (k) return Math.round(parseFloat(k[1]) * 1000);
  // "₹90000" / "rs 90000" / "90000"
  const raw = t.match(/(?:₹|rs\.?|inr)?\s*(\d{4,7})/);
  if (raw) return parseInt(raw[1], 10);
  return undefined;
}

const USE_CASE_KEYWORDS: Record<UseCase, RegExp> = {
  gaming: /\b(gam(e|ing)|fps|esports|valorant|warzone|aaa)\b/,
  coding: /\b(cod(e|ing)|program|develop|dev\b|compil|docker|vm\b|software)\b/,
  editing: /\b(edit|premiere|davinci|4k|video|resolve|footage)\b/,
  rendering3d: /\b(render|blender|3d|cad|maya|solidworks|modeling)\b/,
  aiml: /\b(ai\b|ml\b|machine learning|model|llm|train(ing)?|pytorch|tensor)\b/,
  streaming: /\b(stream|obs|twitch|broadcast)\b/,
  office: /\b(office|brows|excel|word|study|student|general|everyday)\b/,
};

function parseUseCases(text: string): UseCase[] {
  const t = text.toLowerCase();
  const found = USE_CASES.filter((uc) => USE_CASE_KEYWORDS[uc].test(t));
  return found.length ? found : [];
}

function parseAesthetic(text: string): Aesthetic | undefined {
  const t = text.toLowerCase();
  if (/\brgb\b|colou?rful|lighting/.test(t)) return "rgb";
  if (/\bwhite\b|snow|clean look/.test(t)) return "white";
  if (/\bblack\b|blackout|stealth|dark\b/.test(t)) return "black";
  return undefined;
}

function parseMinRam(text: string): number | undefined {
  const m = text.toLowerCase().match(/(\d{1,3})\s*gb(?:\s*ram)?/);
  if (m) {
    const n = parseInt(m[1], 10);
    if ([8, 16, 32, 64, 128].includes(n)) return n;
  }
  return undefined;
}

class MockProvider implements AIProvider {
  async parseBuildRequest(text: string): Promise<ParsedBuildRequest> {
    return {
      budget: parseBudget(text),
      useCases: parseUseCases(text),
      aesthetic: parseAesthetic(text),
      minRamGb: parseMinRam(text),
      notes: "Parsed locally (no AI provider configured). Set AI_PROVIDER for smarter parsing.",
    };
  }

  async explainBuild({ summary, question }: { summary: string; question?: string }): Promise<string> {
    // Deterministic stand-in until a provider is wired.
    if (question) {
      return `Here's the reasoning based on your build:\n\n${summary}\n\n(Configure an AI provider for a conversational answer to: "${question}".)`;
    }
    return summary;
  }

  async fetchMarketPrices(): Promise<Record<string, number>> {
    throw new Error(
      "No AI provider configured. Set AI_PROVIDER + implement fetchMarketPrices() to enable the daily price refresh."
    );
  }

  async fetchComponents(): Promise<FetchedComponent[]> {
    throw new Error(
      "No AI provider configured. Set AI_PROVIDER + implement fetchComponents() to ingest parts from the web."
    );
  }
}

// ------------------------------- Selector -------------------------------
let _provider: AIProvider | null = null;

export function getAI(): AIProvider {
  if (_provider) return _provider;
  switch (process.env.AI_PROVIDER) {
    // case "claude":
    //   _provider = new ClaudeProvider(process.env.ANTHROPIC_API_KEY!); break;
    default:
      _provider = new MockProvider();
  }
  return _provider;
}

export const AI_SCHEMA_HINT = { USE_CASES, AESTHETICS }; // handy when prompting a real LLM
