"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Cpu,
  Sparkles,
  Box,
  Gauge,
  ShieldCheck,
  Wand2,
  CircuitBoard,
  Boxes,
  Zap,
  MessageSquareText,
  RefreshCw,
} from "lucide-react";
import { Nav } from "@/components/Nav";
import { Reveal } from "@/components/Reveal";
import { Logo } from "@/components/Logo";

const stats = [
  { value: "2,300+", label: "Components" },
  { value: "4", label: "CPU platforms" },
  { value: "100%", label: "Compatibility checked" },
  { value: "3", label: "Tailored builds" },
];

const steps = [
  { icon: MessageSquareText, title: "Tell us the goal", body: "Type it naturally — “4K editing + some gaming, quiet, ~₹1.2L” — or pick your budget, purpose and specs." },
  { icon: Cpu, title: "The engine matches", body: "A deterministic solver searches every platform for parts that are fast for your use case and physically compatible." },
  { icon: Gauge, title: "Get 3 tuned builds", body: "Value, Balanced and Performance — each under budget — plus a smart “spend a little more” nudge." },
  { icon: Box, title: "See it in 3D", body: "Watch your rig render live with your case, cooler and RGB theme before you commit." },
];

const features = [
  { icon: ShieldCheck, title: "Guaranteed compatible", body: "Socket, memory type, PSU headroom, GPU length and cooler clearance are all enforced — never a build that won't boot." },
  { icon: Gauge, title: "Bottleneck aware", body: "We balance CPU and GPU to your workload, so you never overspend on one and starve the other." },
  { icon: Zap, title: "Performance-per-rupee", body: "The Value build maximises bang-for-buck; the nudge shows exactly what an extra ₹X buys you." },
  { icon: Wand2, title: "Aesthetic themes", body: "All-white, blackout or full RGB — filter the look, not just the specs." },
  { icon: Boxes, title: "Thousands, kept fresh", body: "A daily AI job refreshes market prices and ingests new parts, so the catalogue keeps growing." },
  { icon: CircuitBoard, title: "Every part explained", body: "Ask “why this GPU?” and get a plain-English answer that knows your whole build." },
];

function BuildConsole() {
  const bars = [
    { label: "GPU", pct: 92, color: "var(--color-violet)" },
    { label: "CPU", pct: 78, color: "var(--color-cyan)" },
    { label: "RAM", pct: 64, color: "var(--color-pink)" },
    { label: "SSD", pct: 80, color: "var(--color-emerald)" },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, rotateX: 12 }}
      animate={{ opacity: 1, scale: 1, rotateX: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      className="relative w-full max-w-md"
      style={{ perspective: 1200 }}
    >
      <div className="absolute -inset-6 -z-10 animate-aurora rounded-[2rem] brand-gradient opacity-40 blur-3xl" />
      <div className="border-glow glow-soft rounded-[1.5rem] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted">
            <span className="h-2 w-2 rounded-full bg-emerald animate-pulse-glow" />
            Live build · Balanced
          </div>
          <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-xs text-cyan">₹92,300</span>
        </div>

        <div className="space-y-3">
          {bars.map((b, i) => (
            <div key={b.label} className="flex items-center gap-3">
              <span className="w-9 font-mono text-xs text-faint">{b.label}</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${b.pct}%` }}
                  transition={{ duration: 1.1, delay: 0.5 + i * 0.15, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: b.color, boxShadow: `0 0 12px ${b.color}` }}
                />
              </div>
              <span className="w-8 text-right font-mono text-xs text-muted">{b.pct}</span>
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {["Ryzen 7", "RTX 4070S", "32GB DDR5"].map((chip, i) => (
            <motion.div
              key={chip}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 + i * 0.12 }}
              className="rounded-lg border border-line bg-surface/60 px-2 py-2 text-center text-[0.7rem] text-muted"
            >
              {chip}
            </motion.div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald/20 bg-emerald/5 px-3 py-2 text-xs text-emerald">
          <ShieldCheck className="h-4 w-4" />
          All 8 parts compatible · 650W recommended
        </div>

        <div className="mt-4 flex justify-center gap-1.5">
          {Array.from({ length: 14 }).map((_, i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: `hsl(${(i * 26 + 260) % 360} 90% 65%)` }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.12 }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "RigForge",
      url: SITE_URL,
      description: "AI-assisted custom PC builder with guaranteed-compatible builds and a 3D preview.",
    },
    {
      "@type": "SoftwareApplication",
      name: "RigForge",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      description:
        "Set a budget and use case and get 3 guaranteed-compatible PC builds from 2,000+ components, with live prices, a 3D preview and buy links.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Nav />
      <main className="flex-1">
        {/* ===================== HERO ===================== */}
        <section className="relative mx-auto flex max-w-6xl flex-col items-center gap-14 px-5 pt-36 pb-24 lg:flex-row lg:items-center lg:gap-8 lg:pt-44">
          <div className="flex-1 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-3 py-1 text-xs text-muted lg:mx-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-violet" />
              AI-assisted · Compatibility-guaranteed
            </motion.div>

            <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.05 }}
                className="block"
              >
                Build the perfect PC
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.18 }}
                className="block text-gradient"
              >
                without the guesswork.
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mx-auto mt-6 max-w-xl text-pretty text-base text-muted sm:text-lg lg:mx-0"
            >
              Set a budget, tell us what it&apos;s for, and RigForge designs three tuned, guaranteed-compatible
              builds — then shows your rig in 3D. No spec sheets. No dead-on-arrival parts.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.42 }}
              className="mt-9 flex flex-col items-center gap-3 sm:flex-row lg:justify-start"
            >
              <Link href="/build" className="btn btn-primary group w-full rounded-xl px-6 py-3.5 sm:w-auto">
                Start building — it&apos;s free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a href="#how" className="btn btn-secondary w-full rounded-xl px-6 py-3.5 sm:w-auto">
                See how it works
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mt-12 grid max-w-md grid-cols-4 gap-4 lg:mx-0"
            >
              {stats.map((s) => (
                <div key={s.label} className="text-center lg:text-left">
                  <div className="text-xl font-semibold text-gradient-brand sm:text-2xl">{s.value}</div>
                  <div className="mt-0.5 text-[0.7rem] leading-tight text-faint">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          <div className="flex flex-1 justify-center lg:justify-end">
            <BuildConsole />
          </div>
        </section>

        {/* ===================== HOW IT WORKS ===================== */}
        <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
          <Reveal className="mb-14 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-violet">How it works</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">From idea to rig in four steps</h2>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08}>
                <div className="card card-hover group h-full p-6">
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl brand-gradient text-white shadow-lg shadow-violet/20">
                    <s.icon className="h-5 w-5" />
                  </div>
                  <div className="mb-1 font-mono text-xs text-faint">0{i + 1}</div>
                  <h3 className="mb-2 font-semibold">{s.title}</h3>
                  <p className="text-sm text-muted">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ===================== FEATURES ===================== */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
          <Reveal className="mb-14 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-cyan">Why RigForge</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Smart where it matters</h2>
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={(i % 3) * 0.08}>
                <div className="card card-hover h-full p-6">
                  <f.icon className="mb-4 h-6 w-6 text-cyan" />
                  <h3 className="mb-2 font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted">{f.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ===================== AI ===================== */}
        <section id="ai" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-line glass p-8 sm:p-12">
              <div className="grid items-center gap-10 lg:grid-cols-2">
                <div>
                  <p className="mb-3 inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.2em] text-violet">
                    <Sparkles className="h-4 w-4" /> AI, used honestly
                  </p>
                  <h2 className="mb-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                    AI talks to you. The engine builds.
                  </h2>
                  <p className="mb-6 text-muted">
                    LLMs hallucinate prices and invent parts, so we never let AI pick your components. Instead it does
                    what it&apos;s great at: understanding your words, explaining trade-offs, and keeping prices fresh.
                  </p>
                  <ul className="space-y-3 text-sm">
                    {([
                      [MessageSquareText, "Natural-language builds", "“Quiet white editing PC, ~₹1L” → a structured, buildable request."],
                      [CircuitBoard, "Explain any choice", "“Why this PSU?” answered with your full build in context."],
                      [RefreshCw, "Daily price refresh", "An AI job tracks market prices and ingests new parts every day."],
                    ] as const).map(([Icon, t, d]) => (
                      <li key={t} className="flex gap-3">
                        <Icon className="mt-0.5 h-5 w-5 shrink-0 text-cyan" />
                        <span>
                          <span className="font-medium text-fg">{t}</span> <span className="text-muted">— {d}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-line bg-ink-2/70 p-5 font-mono text-sm">
                  <div className="mb-3 flex gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-pink/70" />
                    <span className="h-3 w-3 rounded-full bg-amber/70" />
                    <span className="h-3 w-3 rounded-full bg-emerald/70" />
                  </div>
                  <p className="text-muted">
                    <span className="text-cyan">you ▸</span> 4k video editing plus some gaming, quiet, white build, around 1.2 lakh
                  </p>
                  <p className="mt-3 text-faint">rigforge ▸ parsed</p>
                  <pre className="mt-1 whitespace-pre-wrap text-emerald">{`{
  budget: 120000,
  useCases: ["editing", "gaming"],
  aesthetic: "white",
  minRamGb: 32
}`}</pre>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* ===================== CTA ===================== */}
        <section className="mx-auto max-w-6xl px-5 py-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-line p-12 text-center">
              <div className="absolute inset-0 -z-10 brand-gradient opacity-15" />
              <div className="absolute -inset-x-20 -top-24 -z-10 h-64 animate-aurora brand-gradient opacity-30 blur-3xl" />
              <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-5xl">
                Your next build is three clicks away.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-muted">
                No account needed. Set a budget, describe the goal, and watch it come together.
              </p>
              <Link href="/build" className="btn btn-primary group mt-8 rounded-xl px-8 py-4 text-base">
                Build my PC
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </section>

        {/* ===================== FOOTER ===================== */}
        <footer className="border-t border-line/60">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-faint sm:flex-row">
            <Logo />
            <p>Built for people who&apos;d rather play than spec-hunt.</p>
            <p>© 2026 RigForge</p>
          </div>
        </footer>
      </main>
    </>
  );
}
