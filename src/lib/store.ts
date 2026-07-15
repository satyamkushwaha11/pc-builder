"use client";

import { create } from "zustand";
import type { UseCase, Aesthetic, Peripheral, PeripheralCategory } from "./types";
import type { Recommendation, Tier } from "./engine";

interface BuilderState {
  // inputs
  budget?: number;
  useCases: UseCase[];
  aesthetic: Aesthetic;
  minRamGb?: number;

  // results
  loading: boolean;
  error?: string;
  recommendation?: Recommendation;
  selectedTier: Tier;

  // peripherals (optional add-ons)
  peripherals: Peripheral[];
  selectedPeripherals: Partial<Record<PeripheralCategory, Peripheral>>;

  // actions
  setBudget: (b?: number) => void;
  toggleUseCase: (u: UseCase) => void;
  setAesthetic: (a: Aesthetic) => void;
  setMinRam: (n?: number) => void;
  applyParsed: (p: { budget?: number; useCases?: UseCase[]; aesthetic?: Aesthetic; minRamGb?: number }) => void;
  setTier: (t: Tier) => void;
  submit: () => Promise<void>;
  reset: () => void;
  loadPeripherals: () => Promise<void>;
  togglePeripheral: (p: Peripheral) => void;
  peripheralsTotal: () => number;
}

export const useBuilder = create<BuilderState>((set, get) => ({
  budget: 90000, // matches the slider's default so a user who doesn't drag still gets a targeted build
  useCases: [],
  aesthetic: "neutral",
  minRamGb: undefined,
  loading: false,
  selectedTier: "balanced",
  peripherals: [],
  selectedPeripherals: {},

  setBudget: (b) => set({ budget: b }),
  toggleUseCase: (u) =>
    set((s) => ({ useCases: s.useCases.includes(u) ? s.useCases.filter((x) => x !== u) : [...s.useCases, u] })),
  setAesthetic: (a) => set({ aesthetic: a }),
  setMinRam: (n) => set({ minRamGb: n }),
  applyParsed: (p) =>
    set((s) => ({
      budget: p.budget ?? s.budget,
      useCases: p.useCases && p.useCases.length ? p.useCases : s.useCases,
      aesthetic: p.aesthetic ?? s.aesthetic,
      minRamGb: p.minRamGb ?? s.minRamGb,
    })),
  setTier: (t) => set({ selectedTier: t }),

  submit: async () => {
    const { budget, useCases, aesthetic, minRamGb } = get();
    set({ loading: true, error: undefined });
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          budget,
          useCases,
          aesthetic: aesthetic === "neutral" ? undefined : aesthetic,
          minRamGb,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Failed to build");
      const rec: Recommendation = await res.json();
      const tier = rec.builds.find((b) => b.tier === "balanced") ? "balanced" : rec.builds[0]?.tier ?? "balanced";
      set({ recommendation: rec, selectedTier: tier, loading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : "Something went wrong", loading: false });
    }
  },

  reset: () => set({ recommendation: undefined, error: undefined, selectedTier: "balanced", selectedPeripherals: {} }),

  loadPeripherals: async () => {
    if (get().peripherals.length) return;
    try {
      const res = await fetch("/api/peripherals");
      const { peripherals } = await res.json();
      set({ peripherals });
    } catch {
      /* non-fatal — peripherals are optional */
    }
  },
  togglePeripheral: (p) =>
    set((s) => {
      const cur = s.selectedPeripherals[p.category];
      const next = { ...s.selectedPeripherals };
      if (cur && cur.id === p.id) delete next[p.category];
      else next[p.category] = p;
      return { selectedPeripherals: next };
    }),
  peripheralsTotal: () => Object.values(get().selectedPeripherals).reduce((sum, p) => sum + (p?.price ?? 0), 0),
}));
