// ---------------------------------------------------------------------------
// The recommendation engine — the deterministic "brain".
//
// Given a budget + use case(s) + preferences, it produces three compatible,
// buildable machines (Value / Balanced / Performance) plus a "spend a little
// more" nudge. It GUARANTEES physical compatibility (socket, memory type, PSU
// headroom, GPU/cooler clearance) — the AI layer never picks parts, it only
// explains what this engine chose.
//
// Strategy: because compatibility is dominated by the CPU platform (socket +
// memory type), we build the best machine within each platform independently,
// then keep the best-scoring result. Within a platform, sockets/memory are
// fixed, so upgrades can never silently break the board/RAM.
// ---------------------------------------------------------------------------

import { CATEGORIES, type Category, type Aesthetic, type UseCase, type PartInput } from "./types";
import { combineProfiles, type UseCaseProfile } from "./usecases";

export type Tier = "value" | "balanced" | "performance";
type Strategy = "efficiency" | "raw";

export interface BuildRequest {
  budget?: number;
  useCases: UseCase[];
  aesthetic?: Aesthetic;
  minRamGb?: number;
}

export type PartMap = Partial<Record<Category, PartInput>>;

export interface CompatIssue {
  level: "error" | "warn";
  message: string;
}

export interface BuildResult {
  tier: Tier;
  parts: PartMap;
  totalPrice: number;
  score: number; // 0-100 weighted performance for the chosen use case
  issues: CompatIssue[];
  estimates: { wattageDraw: number; recommendedPsuW: number; bottleneck?: string };
}

export interface Nudge {
  extraCost: number;
  gainPct: number;
  changes: { category: Category; from: string; to: string }[];
  build: BuildResult;
}

export interface Recommendation {
  builds: BuildResult[];
  nudge?: Nudge;
  meta: {
    budget?: number;
    usedDefaultBudget: boolean;
    profileMins: { ramGb: number; vramGb: number };
    notes: string[];
  };
}

const DEFAULT_BUDGET = 100000;
const PSU_HEADROOM = 1.5; // recommend ~1.5x the estimated draw
const SYSTEM_OVERHEAD_W = 90; // board, RAM, fans, drives

// -------- small helpers --------
const n = (x: number | null | undefined, d = 0) => (typeof x === "number" ? x : d);
const socketSupport = (p: PartInput): string[] => (p.specs?.socketSupport as string[]) ?? [];
const formFactorSupport = (p: PartInput): string[] => (p.specs?.formFactorSupport as string[]) ?? [];
const maxGpuLen = (p: PartInput) => n(p.specs?.maxGpuLengthMm as number, 9999);
const maxCoolerH = (p: PartInput) => n(p.specs?.maxCoolerHeightMm as number, 9999);
const recPsu = (p: PartInput) => n(p.specs?.recommendedPsuW as number, 0);
const vram = (p: PartInput) => n(p.specs?.vramGb as number, 0);
const hasIgpu = (p: PartInput) => Boolean(p.specs?.integratedGraphics);

interface Platform {
  socket: string;
  memoryType: string;
}

function groupByCategory(parts: PartInput[]): Record<Category, PartInput[]> {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c, [] as PartInput[]])) as Record<Category, PartInput[]>;
  for (const p of parts) if (out[p.category]) out[p.category].push(p);
  for (const c of CATEGORIES) out[c].sort((a, b) => a.price - b.price);
  return out;
}

function platforms(byCat: Record<Category, PartInput[]>): Platform[] {
  const seen = new Map<string, Platform>();
  for (const mb of byCat.motherboard) {
    if (!mb.socket || !mb.memoryType) continue;
    const key = `${mb.socket}|${mb.memoryType}`;
    if (!seen.has(key)) seen.set(key, { socket: mb.socket, memoryType: mb.memoryType });
  }
  return [...seen.values()];
}

// -------- candidate frontier (keeps the engine fast on huge catalogues) --------
// Group parts by the discrete attributes that actually gate a build (socket,
// memory type, capacity, aesthetic, …). Within each group only the price↔perf
// "skyline" can ever be optimal — a costlier part that isn't faster is never
// chosen — so we drop the dominated rest. Recommendations are identical; the
// search space shrinks from thousands to dozens.
function candidateKey(p: PartInput): string {
  const sp = p.specs ?? {};
  switch (p.category) {
    case "cpu":
      return `${p.socket}|${sp.integratedGraphics ? 1 : 0}`;
    case "motherboard":
      return `${p.socket}|${p.memoryType}|${p.formFactor}`;
    case "ram": {
      const c = n(p.capacityGb);
      const bucket = c >= 64 ? "64" : c >= 32 ? "32" : c >= 16 ? "16" : "8";
      return `${p.memoryType}|${bucket}|${p.aesthetic}`;
    }
    case "gpu":
      return `${p.aesthetic}|${n(sp.vramGb as number) >= 12 ? "hi" : "lo"}`;
    case "storage":
      return `${p.iface}|${p.capacityGb}`;
    case "psu":
      return `${p.formFactor}|${p.wattage}`;
    case "case": {
      const atx = (sp.formFactorSupport as string[] | undefined)?.includes("ATX") ? "atx" : "sff";
      return `${p.aesthetic}|${atx}|${n(sp.maxGpuLengthMm as number) >= 360 ? "big" : "std"}|${n(sp.maxCoolerHeightMm as number) >= 160 ? "tall" : "low"}`;
    }
    case "cooler": {
      const tdp = n(p.tdpRating);
      const tier = tdp >= 320 ? "x" : tdp >= 250 ? "h" : tdp >= 180 ? "m" : "l";
      return `${sp.coolerType}|${p.aesthetic}|${tier}`;
    }
    default:
      return "x";
  }
}

function frontier(parts: PartInput[]): PartInput[] {
  const groups = new Map<string, PartInput[]>();
  for (const p of parts) {
    const k = candidateKey(p);
    const g = groups.get(k);
    if (g) g.push(p);
    else groups.set(k, [p]);
  }
  const out: PartInput[] = [];
  for (const g of groups.values()) {
    g.sort((a, b) => a.price - b.price || b.perfScore - a.perfScore);
    let maxPerf = -Infinity;
    for (const p of g) {
      if (p.perfScore > maxPerf) {
        out.push(p);
        maxPerf = p.perfScore;
      }
    }
  }
  return out.sort((a, b) => a.price - b.price);
}

// -------- power / compatibility --------
function powerDraw(b: PartMap): number {
  return n(b.cpu?.powerDraw) + n(b.gpu?.powerDraw) + SYSTEM_OVERHEAD_W;
}
function requiredPsuW(b: PartMap): number {
  const byHeadroom = Math.ceil((powerDraw(b) * PSU_HEADROOM) / 50) * 50;
  const byGpu = b.gpu ? recPsu(b.gpu) : 0;
  return Math.max(byHeadroom, byGpu);
}

function compat(b: PartMap): CompatIssue[] {
  const issues: CompatIssue[] = [];
  const { cpu, motherboard: mb, ram, gpu, psu, case: pcCase, cooler } = b;

  if (cpu && mb && cpu.socket !== mb.socket)
    issues.push({ level: "error", message: `CPU socket ${cpu.socket} ≠ motherboard ${mb.socket}` });
  if (ram && mb && ram.memoryType !== mb.memoryType)
    issues.push({ level: "error", message: `${ram.memoryType} RAM won't fit a ${mb.memoryType} board` });
  if (psu) {
    const req = requiredPsuW(b);
    if (n(psu.wattage) < req)
      issues.push({ level: "error", message: `PSU ${n(psu.wattage)}W below the ~${req}W this build needs` });
  }
  if (pcCase && mb && !formFactorSupport(pcCase).includes(mb.formFactor ?? ""))
    issues.push({ level: "error", message: `${mb.formFactor} board doesn't fit the ${pcCase.name}` });
  if (pcCase && gpu && n(gpu.lengthMm) > maxGpuLen(pcCase))
    issues.push({ level: "error", message: `${gpu.name} (${n(gpu.lengthMm)}mm) too long for the case` });
  if (pcCase && cooler && n(cooler.heightMm) > maxCoolerH(pcCase))
    issues.push({ level: "error", message: `${cooler.name} too tall for the case` });
  if (cpu && cooler && !socketSupport(cooler).includes(cpu.socket ?? ""))
    issues.push({ level: "error", message: `${cooler.name} doesn't mount on ${cpu.socket}` });
  if (cpu && cooler && n(cooler.tdpRating) < n(cpu.powerDraw))
    issues.push({ level: "warn", message: `${cooler.name} may struggle with the ${cpu.name}'s heat` });

  return issues;
}

const totalPrice = (b: PartMap) => CATEGORIES.reduce((s, c) => s + n(b[c]?.price), 0);

// -------- scoring --------
function scoreBuild(b: PartMap, profile: UseCaseProfile, req: BuildRequest): number {
  // Contrast the weights so the category that matters most for this use case
  // actually leads the score (a plain average lets 7 minor parts drown the GPU).
  const CONTRAST = 1.9;
  let weighted = 0;
  let wsum = 0;
  for (const c of CATEGORIES) {
    const part = b[c];
    if (!part) continue;
    const w = profile.weights[c] ** CONTRAST;
    weighted += part.perfScore * w;
    wsum += w;
  }
  let s = wsum > 0 ? weighted / wsum : 0;

  // Bottleneck penalty: CPU/GPU imbalance hurts most when both matter.
  if (b.cpu && b.gpu) {
    const diff = Math.abs(b.cpu.perfScore - b.gpu.perfScore);
    const pull = Math.min(profile.weights.cpu, profile.weights.gpu);
    s -= diff * 0.15 * pull;
  }
  // Reward meeting the use case's RAM / VRAM floors.
  if (b.ram && n(b.ram.capacityGb) >= profile.minRamGb) s += 2;
  if (profile.minVramGb > 0 && b.gpu && vram(b.gpu) >= profile.minVramGb) s += 2;

  // Aesthetic match is a gentle bonus (never a hard filter, so builds never fail).
  if (req.aesthetic && req.aesthetic !== "neutral") {
    if (b.case?.aesthetic === req.aesthetic) s += 3;
    if (b.cooler?.aesthetic === req.aesthetic) s += 1;
    if (b.ram?.aesthetic === req.aesthetic) s += 1;
  }
  return Math.max(0, Math.min(100, s));
}

// -------- enabler self-healing (psu / case / cooler) --------
// After changing any part, make sure the power/clearance enablers still work,
// bumping them UP to the cheapest valid option. Returns null if impossible.
function fixEnablers(
  b: PartMap,
  byCat: Record<Category, PartInput[]>,
): PartMap | null {
  const out: PartMap = { ...b };
  const cpu = out.cpu;
  const mb = out.motherboard;
  if (!cpu || !mb) return null;

  // cooler: must mount the socket and handle the TDP.
  const coolerOk = (cl?: PartInput) =>
    !!cl && socketSupport(cl).includes(cpu.socket ?? "") && n(cl.tdpRating) >= n(cpu.powerDraw);
  if (!coolerOk(out.cooler)) {
    out.cooler = byCat.cooler.find(coolerOk);
    if (!out.cooler) return null;
  }

  // case: must fit the board form factor, the GPU length and the cooler height.
  const caseOk = (cs?: PartInput) =>
    !!cs &&
    formFactorSupport(cs).includes(mb.formFactor ?? "") &&
    (!out.gpu || n(out.gpu.lengthMm) <= maxGpuLen(cs)) &&
    (!out.cooler || n(out.cooler.heightMm) <= maxCoolerH(cs));
  if (!caseOk(out.case)) {
    out.case = byCat.case.find(caseOk);
    // If no case fits the (tall) cooler, drop to a low-profile AIO and retry.
    if (!out.case) {
      const aio = byCat.cooler.find(
        (cl) => coolerOk(cl) && n(cl.heightMm) <= 60,
      );
      if (aio) {
        out.cooler = aio;
        out.case = byCat.case.find(caseOk);
      }
    }
    if (!out.case) return null;
  }

  // psu: must supply the required wattage.
  const req = requiredPsuW(out);
  if (!out.psu || n(out.psu.wattage) < req) {
    out.psu = byCat.psu.find((p) => n(p.wattage) >= req);
    if (!out.psu) return null;
  }
  return out;
}

// -------- baseline: cheapest valid build on a platform --------
function cheapestBaseline(
  byCat: Record<Category, PartInput[]>,
  pf: Platform,
  profile: UseCaseProfile,
): PartMap | null {
  const cpu = byCat.cpu.find((c) => c.socket === pf.socket);
  const mb = byCat.motherboard.find((m) => m.socket === pf.socket && m.memoryType === pf.memoryType);
  const ram = byCat.ram.find((r) => r.memoryType === pf.memoryType && n(r.capacityGb) >= profile.minRamGb);
  const storage = byCat.storage[0];
  if (!cpu || !mb || !ram || !storage) return null;

  let gpu: PartInput | undefined;
  const needGpu = profile.needsDiscreteGpu || !hasIgpu(cpu) || profile.minVramGb > 0;
  if (needGpu) {
    gpu = byCat.gpu.find((g) => vram(g) >= profile.minVramGb) ?? byCat.gpu[0];
    if (!gpu) return null;
  }

  const base: PartMap = { cpu, motherboard: mb, ram, storage, gpu };
  return fixEnablers(base, byCat);
}

// Candidates for a category on a given platform (sockets / memory type must match).
function platformCandidates(byCat: Record<Category, PartInput[]>, pf: Platform, c: Category): PartInput[] {
  if (c === "cpu") return byCat.cpu.filter((x) => x.socket === pf.socket);
  if (c === "motherboard") return byCat.motherboard.filter((x) => x.socket === pf.socket && x.memoryType === pf.memoryType);
  if (c === "ram") return byCat.ram.filter((x) => x.memoryType === pf.memoryType);
  return byCat[c];
}

// Greedy: from `seed`, repeatedly apply the single best upgrade (max marginal
// gain, or gain-per-₹ for the efficiency strategy) that stays within budget.
// A `lock`ed category is never touched — used to hold an anchor part fixed.
function greedyFill(
  byCat: Record<Category, PartInput[]>,
  pf: Platform,
  profile: UseCaseProfile,
  req: BuildRequest,
  target: number,
  strategy: Strategy,
  seed: PartMap,
  lock?: Category,
  collect?: (b: PartMap) => void,
): PartMap {
  let build = seed;
  collect?.(build);
  if (totalPrice(build) > target) return build;

  for (let iter = 0; iter < 60; iter++) {
    const baseScore = scoreBuild(build, profile, req);
    const basePrice = totalPrice(build);
    let best: { build: PartMap; metric: number } | null = null;

    for (const c of CATEGORIES) {
      if (c === lock) continue;
      const current = build[c];
      for (const cand of platformCandidates(byCat, pf, c)) {
        if (current && cand.id === current.id) continue;
        if (current && cand.price < current.price) continue; // only consider upgrades
        const trial = fixEnablers({ ...build, [c]: cand }, byCat);
        if (!trial) continue;
        if (compat(trial).some((i) => i.level === "error")) continue;
        const price = totalPrice(trial);
        if (price > target) continue;
        const gain = scoreBuild(trial, profile, req) - baseScore;
        if (gain <= 0.0001) continue;
        const dPrice = price - basePrice;
        const metric = strategy === "efficiency" ? gain / Math.max(1, dPrice) : gain;
        if (!best || metric > best.metric) best = { build: trial, metric };
      }
    }
    if (!best) break;
    build = best.build;
    collect?.(build);
  }
  return build;
}

// The highest-weight category is the "anchor" — the part that defines the use
// case (GPU for gaming, CPU for coding). Pure greedy can under-invest in it, so
// we ALSO try fixing each of its options and optimising everything else around it.
function anchorCategory(profile: UseCaseProfile): Category {
  let best: Category = "cpu";
  for (const c of CATEGORIES) if (profile.weights[c] > profile.weights[best]) best = c;
  return best;
}

const sig = (b: PartMap) => CATEGORIES.map((c) => b[c]?.id ?? "").join("|");

// Pick ≤k parts spread across the price range (keeps anchor enumeration cheap).
function samplePrice(list: PartInput[], k: number): PartInput[] {
  if (list.length <= k) return list;
  const sorted = [...list].sort((a, b) => a.price - b.price);
  const out: PartInput[] = [];
  for (let i = 0; i < k; i++) out.push(sorted[Math.floor((i * (sorted.length - 1)) / (k - 1))]);
  return [...new Set(out)];
}

// Explore one platform up to `target`, emitting every build encountered (cheapest
// baseline, each greedy step, each anchor-seeded path) via `collect`. Tiers are
// chosen from this pool afterwards, so the greedy paths supply good builds at every
// price point without re-running the whole search once per budget target.
function collectPlatform(
  byCat: Record<Category, PartInput[]>,
  pf: Platform,
  profile: UseCaseProfile,
  req: BuildRequest,
  target: number,
  collect: (b: PartMap) => void,
): void {
  const baseline = cheapestBaseline(byCat, pf, profile);
  if (!baseline) return;
  collect(baseline);
  if (totalPrice(baseline) > target) return;

  // Two full sweeps: raw (max score) and efficiency (best bang-for-buck).
  greedyFill(byCat, pf, profile, req, target, "raw", baseline, undefined, collect);
  greedyFill(byCat, pf, profile, req, target, "efficiency", baseline, undefined, collect);

  // Anchor enumeration: fix a spread of the top-weight category's options and
  // optimise the rest around each — stops the build under-investing in what matters.
  const anchor = anchorCategory(profile);
  if (baseline[anchor]) {
    for (const cand of samplePrice(platformCandidates(byCat, pf, anchor), 10)) {
      const seed = fixEnablers({ ...baseline, [anchor]: cand }, byCat);
      if (!seed || totalPrice(seed) > target) continue;
      greedyFill(byCat, pf, profile, req, target, "raw", seed, anchor, collect);
    }
  }
}

function buildPool(
  byCat: Record<Category, PartInput[]>,
  pfs: Platform[],
  profile: UseCaseProfile,
  req: BuildRequest,
  B: number,
  hasBudget: boolean,
): PartMap[] {
  const maxTarget = hasBudget ? Math.round(B * 1.15) : 220000;
  const pool: PartMap[] = [];
  const seen = new Set<string>();
  const add = (b: PartMap) => {
    const k = sig(b);
    if (seen.has(k)) return;
    seen.add(k);
    pool.push(b);
  };
  for (const pf of pfs) collectPlatform(byCat, pf, profile, req, maxTarget, add);
  return pool;
}

function finalize(build: PartMap, tier: Tier, profile: UseCaseProfile, req: BuildRequest, budgetCap: number): BuildResult {
  const issues = compat(build);
  const price = totalPrice(build);
  if (price > budgetCap)
    issues.push({ level: "warn", message: `₹${(price - budgetCap).toLocaleString("en-IN")} over budget — the cheapest build that still meets your needs.` });

  const draw = powerDraw(build);
  let bottleneck: string | undefined;
  if (build.cpu && build.gpu) {
    const d = build.cpu.perfScore - build.gpu.perfScore;
    if (d > 22) bottleneck = "GPU is the limiter — a stronger card would balance this build.";
    else if (d < -22) bottleneck = "CPU is the limiter — a stronger processor would balance this build.";
  }

  return {
    tier,
    parts: build,
    totalPrice: price,
    score: Math.round(scoreBuild(build, profile, req) * 10) / 10,
    issues,
    estimates: { wattageDraw: draw, recommendedPsuW: requiredPsuW(build), bottleneck },
  };
}

function diffParts(a: PartMap, b: PartMap): { category: Category; from: string; to: string }[] {
  const changes: { category: Category; from: string; to: string }[] = [];
  for (const c of CATEGORIES) {
    if (a[c]?.id !== b[c]?.id)
      changes.push({ category: c, from: a[c]?.name ?? "—", to: b[c]?.name ?? "—" });
  }
  return changes;
}

// ------------------------------- entry point -------------------------------
type Scored = { b: PartMap; score: number; price: number };

export function recommend(parts: PartInput[], req: BuildRequest): Recommendation {
  const profile = combineProfiles(req.useCases);
  if (req.minRamGb) profile.minRamGb = Math.max(profile.minRamGb, req.minRamGb);

  const byCat = groupByCategory(parts);
  // Trim each category to its price↔performance frontier — keeps the search fast
  // on a multi-thousand-part catalogue with no change to the builds chosen.
  for (const c of CATEGORIES) byCat[c] = frontier(byCat[c]);
  const pfs = platforms(byCat);
  const notes: string[] = [];

  const hasBudget = typeof req.budget === "number" && req.budget > 0;
  const B = hasBudget ? (req.budget as number) : DEFAULT_BUDGET;
  const budgetCap = hasBudget ? B : Number.POSITIVE_INFINITY;
  if (!hasBudget) notes.push("No budget set — showing a range from entry to high-end. Set a budget to tailor all three builds.");

  const pool: Scored[] = buildPool(byCat, pfs, profile, req, B, hasBudget).map((b) => ({
    b,
    score: scoreBuild(b, profile, req),
    price: totalPrice(b),
  }));

  const emptyMeta = {
    budget: req.budget,
    usedDefaultBudget: !hasBudget,
    profileMins: { ramGb: profile.minRamGb, vramGb: profile.minVramGb },
  };
  if (!pool.length)
    return { builds: [], meta: { ...emptyMeta, notes: [...notes, "No buildable configuration found for these requirements."] } };

  // Best-scoring build with price ≤ cap (excluding already-chosen). Falls back to
  // the cheapest available when nothing fits the cap (very low budgets).
  const bestUnder = (cap: number, exclude: Set<string>): Scored | null => {
    const avail = pool.filter((x) => !exclude.has(sig(x.b)));
    if (!avail.length) return null;
    const fit = avail.filter((x) => x.price <= cap);
    if (fit.length) return fit.reduce((a, x) => (x.score > a.score ? x : a));
    return avail.reduce((a, x) => (x.price < a.price ? x : a));
  };

  // Nested caps → Performance ≥ Balanced ≥ Value in score. Only exclude on an
  // exact tie, so a lower tier can never end up outscoring a higher one.
  const caps = hasBudget
    ? { value: Math.round(B * 0.65), balanced: Math.round(B * 0.9), performance: B }
    : { value: 45000, balanced: 90000, performance: 180000 };

  const used = new Set<string>();
  const perf = bestUnder(caps.performance, used);
  if (perf) used.add(sig(perf.b));
  let bal = bestUnder(caps.balanced, new Set());
  if (bal && perf && sig(bal.b) === sig(perf.b)) bal = bestUnder(caps.balanced, used);
  if (bal) used.add(sig(bal.b));
  let val = bestUnder(caps.value, new Set());
  if (val && ((bal && sig(val.b) === sig(bal.b)) || (perf && sig(val.b) === sig(perf.b)))) val = bestUnder(caps.value, used);
  if (val) used.add(sig(val.b));

  const builds = ([
    { tier: "value" as Tier, sel: val },
    { tier: "balanced" as Tier, sel: bal },
    { tier: "performance" as Tier, sel: perf },
  ])
    .filter((c): c is { tier: Tier; sel: Scored } => c.sel !== null)
    .map((c) => finalize(c.sel.b, c.tier, profile, req, budgetCap));

  // Nudge: does spending a little over budget buy a meaningfully better machine?
  let nudge: Nudge | undefined;
  if (hasBudget && perf) {
    const stretch = bestUnder(Math.round(B * 1.15), new Set());
    if (stretch && sig(stretch.b) !== sig(perf.b)) {
      const extraCost = stretch.price - perf.price;
      const gainPct = ((stretch.score - perf.score) / Math.max(1, perf.score)) * 100;
      if (extraCost > 0 && gainPct >= 4) {
        nudge = {
          extraCost,
          gainPct: Math.round(gainPct * 10) / 10,
          changes: diffParts(perf.b, stretch.b),
          build: finalize(stretch.b, "performance", profile, req, Math.round(B * 1.15)),
        };
      }
    }
  }

  return { builds, nudge, meta: { ...emptyMeta, notes } };
}
