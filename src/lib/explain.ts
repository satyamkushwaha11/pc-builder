// A short, honest rationale for WHY each part is in the build and a good choice
// for this use case. Deterministic (no LLM) — derived from the part's role, the
// selected use cases and its real specs. A real AI provider can later replace or
// enrich these strings via getAI().explainBuild().

import type { Category, PartInput, UseCase, ComponentSpecs } from "./types";
import { USE_CASE_META } from "./types";
import type { PartMap } from "./engine";

const n = (x: unknown, d = 0) => (typeof x === "number" ? x : d);
const s = (specs: ComponentSpecs | null | undefined) => specs ?? {};

function primaryLabel(useCases: UseCase[]): string {
  return useCases.length ? USE_CASE_META[useCases[0]].label.toLowerCase() : "everyday use";
}

const isProductivity = (u: UseCase[]) => u.some((x) => ["coding", "editing", "rendering3d", "aiml"].includes(x));
const isGaming = (u: UseCase[]) => u.includes("gaming") || u.includes("streaming");

/** One-line "why it's here" for a category within a build. */
export function explainPart(category: Category, build: PartMap, useCases: UseCase[]): string {
  const p = build[category];
  if (!p) return "";
  const sp = s(p.specs);
  const primary = primaryLabel(useCases);

  switch (category) {
    case "cpu": {
      const cores = n(sp.cores);
      const threads = n(sp.threads);
      const clock = n(sp.boostClockGhz);
      const igpu = Boolean(sp.integratedGraphics);
      if (isProductivity(useCases))
        return `${cores}-core / ${threads}-thread chip that chews through ${primary} workloads — compiling, exporting and rendering all wait on the CPU.${igpu ? " Has integrated graphics too." : ""}`;
      if (isGaming(useCases))
        return `Fast cores boosting to ${clock} GHz feed the graphics card high frame rates without becoming the bottleneck.`;
      return `${cores} cores${igpu ? " with built-in graphics — no separate GPU needed for everyday tasks" : ""}, snappy for ${primary}.`;
    }
    case "gpu": {
      const vramGb = n(sp.vramGb);
      if (isGaming(useCases))
        return `${vramGb} GB card that drives the frame rates — the single biggest factor for gaming, so it gets the largest slice of the budget.`;
      if (useCases.includes("aiml"))
        return `${vramGb} GB of VRAM lets you load and run larger models locally — VRAM is the key limit for AI work.`;
      if (isProductivity(useCases))
        return `${vramGb} GB accelerates timeline playback, GPU renders and exports.`;
      return `A ${vramGb} GB card for smooth visuals and light creative work.`;
    }
    case "ram": {
      const cap = n(p.capacityGb);
      const speed = n(p.speedMhz);
      const need = isProductivity(useCases) ? "large projects, many tabs and VMs" : isGaming(useCases) ? "modern games and background apps" : "everyday multitasking";
      return `${cap} GB keeps ${need} smooth${speed ? `, and ${p.memoryType}-${speed} bandwidth helps the CPU` : ""}.`;
    }
    case "storage": {
      const cap = n(p.capacityGb);
      const read = n(sp.readSpeedMbps);
      const fast = p.iface === "NVMe" ? "fast NVMe" : "an SSD";
      return `${cap >= 1000 ? `${cap / 1000} TB` : `${cap} GB`} of ${fast}${read ? ` (~${read} MB/s)` : ""} — quick boots, fast loads and speedy file work.`;
    }
    case "psu": {
      const w = n(p.wattage);
      const eff = (sp.efficiency as string) ?? "";
      return `${w}W${eff ? ` ${eff}` : ""} supply — comfortable headroom over the build's draw, with room to upgrade the GPU later.`;
    }
    case "motherboard": {
      const chip = (sp.chipset as string) ?? p.socket;
      const m2 = n(sp.m2Slots);
      return `${chip} board matched to the ${p.socket} CPU — ${m2 ? `${m2}× M.2 slots and ` : ""}upgrade headroom for the platform.`;
    }
    case "case": {
      return `Fits the graphics card and cooler, with a ${p.aesthetic === "neutral" ? "clean" : p.aesthetic} look and good airflow.`;
    }
    case "cooler": {
      const type = (sp.coolerType as string) ?? "cooler";
      const tdp = n(p.tdpRating);
      return `${type === "AIO" ? `${n(sp.radiatorMm)}mm liquid cooler` : "Air cooler"} rated for ${tdp}W — keeps the CPU cool and quiet under load.`;
    }
    default:
      return "";
  }
}

/** Why this part is strong value relative to its price tier (one short clause). */
export function valueNote(p: PartInput): string {
  if (p.perfScore >= 88) return "Flagship-tier performance.";
  if (p.perfScore >= 70) return "High performance, strong for the price.";
  if (p.perfScore >= 50) return "Well-balanced mid-range pick.";
  return "Budget-friendly and dependable.";
}
