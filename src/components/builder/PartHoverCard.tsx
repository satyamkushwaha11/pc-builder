"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { ComponentImage } from "@/components/ComponentImage";
import { explainPart, valueNote } from "@/lib/explain";
import { inr } from "@/lib/utils";
import { CATEGORY_META, type Category, type PartInput, type UseCase } from "@/lib/types";
import type { PartMap } from "@/lib/engine";

// Pull a compact, human-readable spec list from a part.
function partSpecs(part: PartInput): [string, string][] {
  const rows: [string, string][] = [];
  const sp = part.specs ?? {};
  const num = (x: unknown) => (typeof x === "number" ? x : undefined);
  const str = (x: unknown) => (typeof x === "string" ? x : undefined);
  const push = (label: string, value?: string | number) => {
    if (value !== undefined && value !== null && value !== "") rows.push([label, String(value)]);
  };

  if (num(sp.cores)) push("Cores", `${num(sp.cores)}c / ${num(sp.threads) ?? "?"}t`);
  if (num(sp.boostClockGhz)) push("Boost clock", `${num(sp.boostClockGhz)} GHz`);
  if (sp.integratedGraphics === true) push("Integrated GPU", "Yes");
  push("Socket", str(part.socket));
  push("Memory", part.category === "cpu" ? undefined : part.memoryType ?? undefined);
  push("Form factor", str(part.formFactor));
  push("Chipset", str(sp.chipset));
  if (num(sp.m2Slots)) push("M.2 slots", num(sp.m2Slots));
  if (num(part.capacityGb)) push("Capacity", num(part.capacityGb)! >= 1000 ? `${num(part.capacityGb)! / 1000} TB` : `${num(part.capacityGb)} GB`);
  if (num(part.speedMhz)) push("Speed", `${num(part.speedMhz)} MHz`);
  push("Kit", str(sp.modules));
  if (num(sp.vramGb)) push("VRAM", `${num(sp.vramGb)} GB`);
  if (num(part.lengthMm)) push("Card length", `${num(part.lengthMm)} mm`);
  if (num(sp.recommendedPsuW)) push("Rec. PSU", `${num(sp.recommendedPsuW)} W`);
  if (num(part.powerDraw)) push("Power draw", `${num(part.powerDraw)} W`);
  if (num(part.pcieGen)) push("PCIe", `Gen ${num(part.pcieGen)}`);
  push("Interface", str(part.iface));
  if (num(sp.readSpeedMbps)) push("Read speed", `${num(sp.readSpeedMbps)} MB/s`);
  if (num(part.wattage)) push("Wattage", `${num(part.wattage)} W`);
  push("Efficiency", str(sp.efficiency));
  push("Modular", str(sp.modular));
  if (num(sp.maxGpuLengthMm)) push("Max GPU", `${num(sp.maxGpuLengthMm)} mm`);
  if (num(sp.maxCoolerHeightMm)) push("Max cooler", `${num(sp.maxCoolerHeightMm)} mm`);
  push("Type", str(sp.coolerType));
  if (num(sp.radiatorMm)) push("Radiator", `${num(sp.radiatorMm)} mm`);
  if (num(part.tdpRating)) push("Cools up to", `${num(part.tdpRating)} W`);
  return rows.slice(0, 8);
}

export function PartHoverCard({
  category,
  build,
  useCases,
  children,
}: {
  category: Category;
  build: PartMap;
  useCases: UseCase[];
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const part = build[category];

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {children}
      <AnimatePresence>
        {open && part && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute z-50 w-[min(20rem,88vw)] left-0 top-full mt-2 sm:left-full sm:top-1/2 sm:mt-0 sm:ml-3 sm:-translate-y-1/2"
          >
            <div className="glass-2 rounded-2xl p-4 shadow-2xl">
              <div className="flex gap-3">
                <ComponentImage
                  category={category}
                  brand={part.brand}
                  name={part.name}
                  imageUrl={part.imageUrl}
                  className="h-16 w-16 shrink-0 rounded-xl"
                  iconClassName="h-7 w-7"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold leading-tight">{part.name}</div>
                  <div className="text-xs text-faint">{CATEGORY_META[category].label} · {part.brand}</div>
                  <div className="mt-1 font-mono text-sm text-gradient-brand">{inr(part.price)}</div>
                </div>
              </div>

              <div className="mt-3 flex items-start gap-2 rounded-lg border border-violet/20 bg-violet/5 p-2.5 text-xs text-muted">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet" />
                <span>
                  <span className="font-medium text-fg">Why it&apos;s here — </span>
                  {explainPart(category, build, useCases)}
                </span>
              </div>

              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
                {partSpecs(part).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-2 border-b border-line/40 pb-1">
                    <dt className="text-faint">{k}</dt>
                    <dd className="text-right font-medium text-fg">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-2 text-[0.7rem] text-faint">{valueNote(part)}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
