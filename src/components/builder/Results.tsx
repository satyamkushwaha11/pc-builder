"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  ShieldCheck,
  AlertTriangle,
  TrendingUp,
  Zap,
  Scale,
  RotateCcw,
  Loader2,
  Plus,
  Check,
  Monitor,
  Keyboard,
  Mouse,
  Headphones,
} from "lucide-react";
import { useBuilder } from "@/lib/store";
import { inr } from "@/lib/utils";
import { ComponentImage } from "@/components/ComponentImage";
import { PartHoverCard } from "@/components/builder/PartHoverCard";
import {
  CATEGORIES,
  CATEGORY_META,
  PERIPHERAL_CATEGORIES,
  PERIPHERAL_META,
  type Aesthetic,
  type PeripheralCategory,
} from "@/lib/types";
import type { BuildResult, Tier } from "@/lib/engine";

const PCPreview = dynamic(() => import("@/components/PCPreview"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full min-h-[22rem] place-items-center text-sm text-muted">
      <span className="animate-pulse">Rendering your rig in 3D…</span>
    </div>
  ),
});

const TIER_META: Record<Tier, { label: string; tag: string; color: string }> = {
  value: { label: "Value", tag: "Best bang-for-buck", color: "var(--color-emerald)" },
  balanced: { label: "Balanced", tag: "The sweet spot", color: "var(--color-violet)" },
  performance: { label: "Performance", tag: "Maxed for the budget", color: "var(--color-pink)" },
};

const PERI_ICON: Record<PeripheralCategory, typeof Monitor> = {
  monitor: Monitor,
  keyboard: Keyboard,
  mouse: Mouse,
  headset: Headphones,
};

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid h-16 w-16 place-items-center">
      <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-surface-2)" strokeWidth="6" />
        <motion.circle
          cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (score / 100) * c }}
          transition={{ duration: 1, ease: "easeOut" }}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <span className="absolute text-sm font-semibold">{Math.round(score)}</span>
    </div>
  );
}

function BuildDetail({ build }: { build: BuildResult }) {
  const useCases = useBuilder((s) => s.useCases);
  const meta = TIER_META[build.tier];
  const errors = build.issues.filter((i) => i.level === "error");
  const warns = build.issues.filter((i) => i.level === "warn");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-2xl border border-line bg-surface/40 p-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-faint">{meta.tag}</div>
          <div className="text-2xl font-semibold">{inr(build.totalPrice)}</div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right text-xs text-muted">
            <div className="flex items-center justify-end gap-1">
              <Zap className="h-3.5 w-3.5 text-amber" />
              {build.estimates.wattageDraw}W draw
            </div>
            <div>{build.estimates.recommendedPsuW}W PSU rec.</div>
          </div>
          <ScoreRing score={build.score} color={meta.color} />
        </div>
      </div>

      {errors.length === 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald/25 bg-emerald/5 px-3 py-2 text-sm text-emerald">
          <ShieldCheck className="h-4 w-4" /> All parts verified compatible
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-pink/30 bg-pink/5 px-3 py-2 text-sm text-pink">
          <AlertTriangle className="h-4 w-4" /> {errors[0].message}
        </div>
      )}

      <ul className="space-y-1.5">
        {CATEGORIES.filter((c) => build.parts[c]).map((c, i) => {
          const p = build.parts[c]!;
          return (
            <motion.li
              key={c}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <PartHoverCard category={c} build={build.parts} useCases={useCases}>
                <div className="flex cursor-help items-center gap-3 rounded-xl border border-line bg-surface/30 px-3 py-2.5 transition-colors hover:border-violet/40 hover:bg-surface/60">
                  <ComponentImage
                    category={c}
                    brand={p.brand}
                    name={p.name}
                    imageUrl={p.imageUrl}
                    className="h-10 w-10 shrink-0 rounded-lg"
                    iconClassName="h-5 w-5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{p.name}</div>
                    <div className="text-xs text-faint">{CATEGORY_META[c].label} · {p.brand}</div>
                  </div>
                  <div className="font-mono text-sm text-muted">{inr(p.price)}</div>
                </div>
              </PartHoverCard>
            </motion.li>
          );
        })}
      </ul>

      {(warns.length > 0 || build.estimates.bottleneck) && (
        <div className="space-y-2 text-xs text-muted">
          {build.estimates.bottleneck && (
            <p className="flex items-start gap-2">
              <Scale className="mt-0.5 h-4 w-4 shrink-0 text-amber" /> {build.estimates.bottleneck}
            </p>
          )}
          {warns.map((w, i) => (
            <p key={i} className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" /> {w.message}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function PeripheralsSection() {
  const { peripherals, selectedPeripherals, togglePeripheral } = useBuilder();
  if (!peripherals.length) return null;

  return (
    <div className="rounded-2xl border border-line bg-surface/30 p-5">
      <h3 className="font-semibold">Complete your setup</h3>
      <p className="mb-4 text-sm text-faint">Optional peripherals — added to your order total.</p>
      <div className="space-y-5">
        {PERIPHERAL_CATEGORIES.map((cat) => {
          const options = peripherals.filter((p) => p.category === cat);
          if (!options.length) return null;
          const Icon = PERI_ICON[cat];
          const selectedId = selectedPeripherals[cat]?.id;
          return (
            <div key={cat}>
              <div className="mb-2 flex items-center gap-1.5 text-sm font-medium text-muted">
                <Icon className="h-4 w-4" /> {PERIPHERAL_META[cat].label}
              </div>
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {options.map((p) => {
                  const active = selectedId === p.id;
                  return (
                    <button
                      key={p.id}
                      onClick={() => togglePeripheral(p)}
                      className={`relative w-40 shrink-0 rounded-xl border p-2.5 text-left transition-all ${
                        active ? "border-violet/60 bg-violet/10" : "border-line bg-surface/40 hover:border-line hover:bg-surface/70"
                      }`}
                    >
                      <ComponentImage category={cat} brand={p.brand} name={p.name} imageUrl={p.imageUrl} className="mb-2 h-16 w-full rounded-lg" iconClassName="h-6 w-6" />
                      <div className="truncate text-xs font-medium">{p.name}</div>
                      <div className="mt-0.5 flex items-center justify-between">
                        <span className="text-xs text-muted">{inr(p.price)}</span>
                        <span className={`grid h-5 w-5 place-items-center rounded-full ${active ? "brand-gradient text-white" : "border border-line text-faint"}`}>
                          {active ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Results() {
  const router = useRouter();
  const {
    recommendation, selectedTier, setTier, aesthetic, reset,
    useCases, budget, loadPeripherals, selectedPeripherals, peripheralsTotal,
  } = useBuilder();
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    loadPeripherals();
  }, [loadPeripherals]);

  if (!recommendation) return null;
  const { builds, nudge, meta } = recommendation;
  if (!builds.length) {
    return (
      <div className="rounded-2xl border border-line bg-surface/40 p-8 text-center text-muted">
        No buildable configuration for those requirements. Try raising the budget or relaxing the specs.
      </div>
    );
  }

  const selected = builds.find((b) => b.tier === selectedTier) ?? builds[0];
  const caseAesthetic: Aesthetic = aesthetic !== "neutral" ? aesthetic : selected.parts.case?.aesthetic ?? "neutral";
  const periTotal = peripheralsTotal();
  const grandTotal = selected.totalPrice + periTotal;

  async function order() {
    setOrdering(true);
    try {
      const componentIds = CATEGORIES.map((c) => selected.parts[c]?.id).filter(Boolean) as string[];
      const peripheralIds = Object.values(selectedPeripherals).map((p) => p!.id);
      const res = await fetch("/api/save-build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier: selected.tier,
          componentIds,
          peripheralIds,
          budget,
          aesthetic: caseAesthetic,
          purposes: useCases,
          totalPrice: grandTotal,
        }),
      });
      const { shareId } = await res.json();
      router.push(`/order/${shareId}`);
    } catch {
      setOrdering(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Your 3 best matches</h2>
          {meta.notes.map((nte, i) => (
            <p key={i} className="mt-1 text-sm text-muted">{nte}</p>
          ))}
        </div>
        <button onClick={reset} className="btn btn-secondary rounded-lg px-3 py-1.5 text-sm text-muted">
          <RotateCcw className="h-3.5 w-3.5" /> Start over
        </button>
      </div>

      {/* Tier tabs */}
      <div className="grid gap-3 sm:grid-cols-3">
        {builds.map((b) => {
          const tm = TIER_META[b.tier];
          const active = b.tier === selectedTier;
          return (
            <button
              key={b.tier}
              onClick={() => setTier(b.tier)}
              className={`relative overflow-hidden rounded-2xl p-4 text-left transition-transform active:scale-[0.98] ${active ? "" : "card card-hover"}`}
              style={active ? { boxShadow: "var(--shadow-2)" } : undefined}
            >
              {active && (
                <motion.span
                  layoutId="tier-glow"
                  className="absolute inset-0 -z-10 rounded-2xl"
                  style={{
                    background: `radial-gradient(120% 100% at 0% 0%, ${tm.color}26, transparent 55%), var(--color-surface)`,
                    boxShadow: `inset 0 0 0 1.5px ${tm.color}, inset 0 1px 0 0 var(--highlight)`,
                  }}
                />
              )}
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: tm.color }}>
                  <span className="h-2 w-2 rounded-full" style={{ background: tm.color, boxShadow: active ? `0 0 8px ${tm.color}` : "none" }} />
                  {tm.label}
                </span>
                <span className="font-mono text-xs text-muted">score {b.score}</span>
              </div>
              <div className="mt-1.5 text-xl font-semibold tracking-tight">{inr(b.totalPrice)}</div>
              <div className="text-xs text-faint">{tm.tag}</div>
            </button>
          );
        })}
      </div>

      {/* Detail + 3D */}
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="order-2 lg:order-1">
          <AnimatePresence mode="wait">
            <motion.div key={selected.tier} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
              <BuildDetail build={selected} />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="order-1 lg:order-2 lg:sticky lg:top-24 lg:h-[32rem]">
          <div className="relative h-80 overflow-hidden rounded-2xl border border-line bg-ink-2 lg:h-full">
            <PCPreview
              aesthetic={caseAesthetic}
              gpuLengthMm={selected.parts.gpu?.lengthMm ?? undefined}
              coolerType={(selected.parts.cooler?.specs?.coolerType as "Air" | "AIO") ?? "Air"}
              vramGb={(selected.parts.gpu?.specs?.vramGb as number) ?? 8}
              labels={{
                cpu: selected.parts.cpu?.name,
                motherboard: selected.parts.motherboard?.name,
                ram: selected.parts.ram?.name,
                gpu: selected.parts.gpu?.name,
                psu: selected.parts.psu?.name,
                case: selected.parts.case?.name,
                cooler: selected.parts.cooler?.name,
              }}
            />
            <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-ink/75 px-2.5 py-1 text-xs text-white/80 backdrop-blur">
              drag to rotate · hover parts for names
            </div>
          </div>
        </div>
      </div>

      {/* Nudge */}
      <AnimatePresence>
        {nudge && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-2xl border border-amber/30 bg-gradient-to-br from-amber/10 to-transparent p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber/15 text-amber">
                  <TrendingUp className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-semibold">
                    Spend {inr(nudge.extraCost)} more → <span className="text-amber">+{nudge.gainPct}% performance</span>
                  </div>
                  <div className="mt-1 text-sm text-muted">
                    Upgrades: {nudge.changes.slice(0, 3).map((c, i) => (
                      <span key={c.category}>{i > 0 && ", "}<span className="text-fg">{c.to}</span></span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-faint">Stretch total</div>
                <div className="text-lg font-semibold">{inr(nudge.build.totalPrice)}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Peripherals */}
      <PeripheralsSection />

      {/* Order CTA */}
      <div className="card flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <div className="text-lg font-semibold">
            {TIER_META[selected.tier].label} build{periTotal > 0 ? " + peripherals" : ""} · <span className="text-gradient-brand">{inr(grandTotal)}</span>
          </div>
          <div className="text-sm text-muted">Get one simple buy link for every part on the next page.</div>
        </div>
        <button onClick={order} disabled={ordering} className="btn btn-primary rounded-xl px-5 py-3 disabled:opacity-60">
          {ordering ? <><Loader2 className="h-4 w-4 animate-spin" /> Preparing…</> : <>Order this build →</>}
        </button>
      </div>
    </motion.div>
  );
}
