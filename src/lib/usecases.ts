import type { Category, UseCase } from "./types";

// For each use case we describe:
//  - weights: how much performance in each category matters (0 = irrelevant, 1 = critical).
//    These drive both budget allocation AND the scoring of a finished build.
//  - minRamGb / minVramGb: hard-ish minimums the engine tries to satisfy.
//  - needsDiscreteGpu: if false, an integrated-graphics CPU can skip the GPU entirely.
export interface UseCaseProfile {
  weights: Record<Category, number>;
  minRamGb: number;
  minVramGb: number;
  needsDiscreteGpu: boolean;
}

export const USE_CASE_PROFILES: Record<UseCase, UseCaseProfile> = {
  gaming: {
    weights: { gpu: 1.0, cpu: 0.7, ram: 0.5, storage: 0.45, motherboard: 0.35, cooler: 0.35, psu: 0.4, case: 0.3 },
    minRamGb: 16,
    minVramGb: 8,
    needsDiscreteGpu: true,
  },
  coding: {
    weights: { cpu: 1.0, ram: 0.9, storage: 0.7, gpu: 0.25, motherboard: 0.4, cooler: 0.4, psu: 0.35, case: 0.3 },
    minRamGb: 16,
    minVramGb: 0,
    needsDiscreteGpu: false,
  },
  editing: {
    weights: { cpu: 0.95, gpu: 0.85, ram: 1.0, storage: 0.8, motherboard: 0.45, cooler: 0.5, psu: 0.5, case: 0.3 },
    minRamGb: 32,
    minVramGb: 8,
    needsDiscreteGpu: true,
  },
  rendering3d: {
    weights: { gpu: 1.0, cpu: 0.9, ram: 0.85, storage: 0.6, motherboard: 0.5, cooler: 0.6, psu: 0.55, case: 0.3 },
    minRamGb: 32,
    minVramGb: 12,
    needsDiscreteGpu: true,
  },
  aiml: {
    weights: { gpu: 1.0, ram: 0.8, cpu: 0.65, storage: 0.6, motherboard: 0.5, cooler: 0.55, psu: 0.6, case: 0.3 },
    minRamGb: 32,
    minVramGb: 12,
    needsDiscreteGpu: true,
  },
  streaming: {
    weights: { cpu: 0.9, gpu: 0.9, ram: 0.6, storage: 0.5, motherboard: 0.4, cooler: 0.45, psu: 0.45, case: 0.3 },
    minRamGb: 16,
    minVramGb: 8,
    needsDiscreteGpu: true,
  },
  office: {
    weights: { cpu: 0.6, ram: 0.5, storage: 0.6, gpu: 0.1, motherboard: 0.35, cooler: 0.3, psu: 0.3, case: 0.3 },
    minRamGb: 8,
    minVramGb: 0,
    needsDiscreteGpu: false,
  },
};

// Combine several selected use cases (multi-purpose builds) into one profile by
// taking the max of each weight and the strictest minimums. Max (not average) so
// that a "coding + gaming" build keeps BOTH the strong-CPU and strong-GPU pull.
export function combineProfiles(useCases: UseCase[]): UseCaseProfile {
  const list = useCases.length ? useCases : (["office"] as UseCase[]);
  const base = USE_CASE_PROFILES[list[0]];
  const weights = { ...base.weights };
  let minRamGb = base.minRamGb;
  let minVramGb = base.minVramGb;
  let needsDiscreteGpu = base.needsDiscreteGpu;

  for (const uc of list.slice(1)) {
    const p = USE_CASE_PROFILES[uc];
    for (const key of Object.keys(weights) as Category[]) {
      weights[key] = Math.max(weights[key], p.weights[key]);
    }
    minRamGb = Math.max(minRamGb, p.minRamGb);
    minVramGb = Math.max(minVramGb, p.minVramGb);
    needsDiscreteGpu = needsDiscreteGpu || p.needsDiscreteGpu;
  }

  return { weights, minRamGb, minVramGb, needsDiscreteGpu };
}
