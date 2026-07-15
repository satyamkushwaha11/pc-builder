"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  Sparkles,
  Wand2,
  Gamepad2,
  Code2,
  Clapperboard,
  Box,
  Brain,
  Radio,
  Briefcase,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { Nav } from "@/components/Nav";
import { Results } from "@/components/builder/Results";
import { useBuilder } from "@/lib/store";
import { USE_CASES, USE_CASE_META, AESTHETICS, type UseCase, type Aesthetic } from "@/lib/types";
import { inr, inrCompact } from "@/lib/utils";

const UC_ICON: Record<UseCase, typeof Gamepad2> = {
  gaming: Gamepad2,
  coding: Code2,
  editing: Clapperboard,
  rendering3d: Box,
  aiml: Brain,
  streaming: Radio,
  office: Briefcase,
};

const AESTHETIC_META: Record<Aesthetic, { label: string; swatch: string }> = {
  neutral: { label: "No preference", swatch: "linear-gradient(135deg,#3a3a55,#5b6cff)" },
  white: { label: "All-white", swatch: "linear-gradient(135deg,#f7f7fb,#c9c9de)" },
  black: { label: "Blackout", swatch: "linear-gradient(135deg,#1b1b26,#050508)" },
  rgb: { label: "Full RGB", swatch: "linear-gradient(135deg,#ff5c8a,#7c5cff,#22d3ee)" },
};

const RAM_OPTIONS: { label: string; value: number | undefined }[] = [
  { label: "Auto", value: undefined },
  { label: "16 GB", value: 16 },
  { label: "32 GB", value: 32 },
  { label: "64 GB", value: 64 },
];

const MIN_BUDGET = 20000;
const  MAX_BUDGET= 1000000;

export default function BuildPage() {
  const {
    budget,
    useCases,
    aesthetic,
    minRamGb,
    loading,
    error,
    recommendation,
    setBudget,
    toggleUseCase,
    setAesthetic,
    setMinRam,
    applyParsed,
    submit,
  } = useBuilder();

  const [noBudget, setNoBudget] = useState(false);
  const [nl, setNl] = useState("");
  const [parsing, setParsing] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (recommendation && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [recommendation]);

  async function autofill() {
    if (!nl.trim()) return;
    setParsing(true);
    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: nl }),
      });
      const parsed = await res.json();
      applyParsed(parsed);
      if (typeof parsed.budget === "number") setNoBudget(false);
    } finally {
      setParsing(false);
    }
  }

  const effectiveBudget = noBudget ? undefined : budget ?? 90000;
  const canSubmit = useCases.length > 0 && !loading;

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pt-28 pb-24 sm:pt-32">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Let&apos;s forge your build</h1>
          <p className="mt-2 text-muted">Describe it in a sentence, or set the details below. Either way you&apos;ll get three compatible builds.</p>
        </motion.div>

        {/* ---------------- Natural-language box ---------------- */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="mt-8 rounded-2xl border-glow p-4"
        >
          <label className="mb-2 flex items-center gap-2 text-sm font-medium text-violet">
            <Sparkles className="h-4 w-4" /> Describe your dream PC
          </label>
          <textarea
            value={nl}
            onChange={(e) => setNl(e.target.value)}
            rows={2}
            placeholder="e.g. 4K video editing plus some gaming, quiet, white build, around 1.2 lakh"
            className="w-full resize-none rounded-xl border border-line bg-ink-2/60 px-4 py-3 text-sm outline-none transition-colors placeholder:text-faint focus:border-violet/60"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-faint">AI fills in the form below. You can tweak anything after.</span>
            <button
              onClick={autofill}
              disabled={parsing || !nl.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-violet/40 bg-violet/10 px-3 py-1.5 text-sm font-medium text-violet transition-colors hover:bg-violet/20 disabled:opacity-50"
            >
              {parsing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
              Auto-fill
            </button>
          </div>
        </motion.div>

        {/* ---------------- Purpose ---------------- */}
        <Section title="What's it for?" subtitle="Pick one or more — builds are tuned to the mix.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {USE_CASES.map((uc) => {
              const Icon = UC_ICON[uc];
              const active = useCases.includes(uc);
              return (
                <button
                  key={uc}
                  onClick={() => toggleUseCase(uc)}
                  className={`group flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-all ${
                    active ? "border-violet/60 bg-violet/10" : "border-line bg-surface/30 hover:border-line hover:bg-surface/60"
                  }`}
                >
                  <Icon className={`h-5 w-5 ${active ? "text-violet" : "text-muted"}`} />
                  <div>
                    <div className="text-sm font-medium">{USE_CASE_META[uc].label}</div>
                    <div className="text-[0.7rem] leading-tight text-faint">{USE_CASE_META[uc].blurb}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </Section>

        {/* ---------------- Budget ---------------- */}
        <Section title="Budget" subtitle="We keep all three builds under this. Or let us show a range.">
          <div className="rounded-2xl border border-line bg-surface/30 p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm text-muted">Target budget</span>
              <span className="font-mono text-lg font-semibold text-gradient-brand">
                {noBudget ? "Any" : inr(effectiveBudget ?? 90000)}
              </span>
            </div>
            <input
              type="range"
              min={MIN_BUDGET}
              max={MAX_BUDGET}
              step={5000}
              disabled={noBudget}
              value={effectiveBudget ?? 90000}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full accent-[var(--color-violet)] disabled:opacity-40"
            />
            <div className="mt-1 flex justify-between text-[0.7rem] text-faint">
              <span>{inrCompact(MIN_BUDGET)}</span>
              <span>{inrCompact(MAX_BUDGET)}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {[50000, 80000, 120000, 200000, 500000, 1000000].map((p) => {
                const active = !noBudget && effectiveBudget === p;
                return (
                  <button
                    key={p}
                    onClick={() => {
                      setNoBudget(false);
                      setBudget(p);
                    }}
                    className={`chip px-2.5 py-1 text-xs transition-colors ${active ? "border-violet/50 text-violet" : "text-muted hover:text-fg"}`}
                  >
                    {inrCompact(p)}
                  </button>
                );
              })}
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                checked={noBudget}
                onChange={(e) => {
                  setNoBudget(e.target.checked);
                  if (e.target.checked) setBudget(undefined);
                  else setBudget(90000);
                }}
                className="accent-[var(--color-violet)]"
              />
              No budget — surprise me with a range
            </label>
          </div>
        </Section>

        {/* ---------------- Aesthetic + RAM ---------------- */}
        <div className="grid gap-6 md:grid-cols-2">
          <Section title="Look" subtitle="The vibe of the case & lighting.">
            <div className="grid grid-cols-2 gap-3">
              {AESTHETICS.map((a) => (
                <button
                  key={a}
                  onClick={() => setAesthetic(a)}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition-all ${
                    aesthetic === a ? "border-cyan/60 bg-cyan/5" : "border-line bg-surface/30 hover:bg-surface/60"
                  }`}
                >
                  <span className="h-7 w-7 shrink-0 rounded-full border border-white/10" style={{ background: AESTHETIC_META[a].swatch }} />
                  <span className="text-sm font-medium">{AESTHETIC_META[a].label}</span>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Memory floor" subtitle="Minimum RAM to guarantee.">
            <div className="grid grid-cols-4 gap-2">
              {RAM_OPTIONS.map((o) => (
                <button
                  key={o.label}
                  onClick={() => setMinRam(o.value)}
                  className={`rounded-xl border py-3 text-sm font-medium transition-all ${
                    minRamGb === o.value ? "border-violet/60 bg-violet/10 text-violet" : "border-line bg-surface/30 text-muted hover:bg-surface/60"
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </Section>
        </div>

        {/* ---------------- Submit ---------------- */}
        <div className={`z-20 mt-10 ${recommendation ? "" : "sticky bottom-4"}`}>
          <motion.button
            onClick={submit}
            disabled={!canSubmit}
            whileTap={{ scale: 0.98 }}
            className="btn btn-primary w-full rounded-2xl px-6 py-4 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> Forging your builds…
              </>
            ) : (
              <>
                Forge my 3 builds <ArrowRight className="h-5 w-5" />
              </>
            )}
          </motion.button>
          {!useCases.length && (
            <p className="mt-2 text-center text-xs text-faint">Pick at least one purpose to continue.</p>
          )}
          {error && <p className="mt-2 text-center text-xs text-pink">{error}</p>}
        </div>

        {/* ---------------- Results ---------------- */}
        {loading && !recommendation && <ResultsSkeleton />}
        {recommendation && (
          <div ref={resultsRef} className="mt-16 scroll-mt-24">
            <Results />
          </div>
        )}
      </main>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-16 space-y-6" aria-hidden>
      <div className="skeleton h-9 w-56" />
      <div className="grid gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-[88px] rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-2.5">
          <div className="skeleton h-20 rounded-2xl" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton h-14 rounded-xl" />
          ))}
        </div>
        <div className="skeleton h-80 rounded-2xl lg:h-[32rem]" />
      </div>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5 }}
      className="mt-8"
    >
      <div className="mb-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {subtitle && <p className="text-sm text-faint">{subtitle}</p>}
      </div>
      {children}
    </motion.section>
  );
}
