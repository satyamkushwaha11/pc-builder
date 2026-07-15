// Core domain types shared by the seed data, the recommendation engine and the UI.

export const CATEGORIES = [
  "cpu",
  "motherboard",
  "ram",
  "gpu",
  "storage",
  "psu",
  "case",
  "cooler",
] as const;
export type Category = (typeof CATEGORIES)[number];

// Human labels + the order parts are added to a build (dependency order matters:
// a motherboard depends on the CPU socket, RAM on the board's memory type, etc.)
export const CATEGORY_META: Record<Category, { label: string; order: number; required: boolean }> = {
  cpu: { label: "Processor", order: 0, required: true },
  motherboard: { label: "Motherboard", order: 1, required: true },
  ram: { label: "Memory", order: 2, required: true },
  gpu: { label: "Graphics Card", order: 3, required: false }, // optional: iGPU can suffice
  storage: { label: "Storage", order: 4, required: true },
  psu: { label: "Power Supply", order: 5, required: true },
  case: { label: "Case", order: 6, required: true },
  cooler: { label: "CPU Cooler", order: 7, required: true },
};

// Peripherals are optional add-ons — NOT part of the compatibility engine.
export const PERIPHERAL_CATEGORIES = ["monitor", "keyboard", "mouse", "headset"] as const;
export type PeripheralCategory = (typeof PERIPHERAL_CATEGORIES)[number];

export const PERIPHERAL_META: Record<PeripheralCategory, { label: string; blurb: string }> = {
  monitor: { label: "Monitor", blurb: "See every frame" },
  keyboard: { label: "Keyboard", blurb: "Type & game" },
  mouse: { label: "Mouse", blurb: "Precision aim" },
  headset: { label: "Headset", blurb: "Immersive audio" },
};

export const ALL_CATEGORIES = [...CATEGORIES, ...PERIPHERAL_CATEGORIES] as const;

export const AESTHETICS = ["neutral", "white", "black", "rgb"] as const;
export type Aesthetic = (typeof AESTHETICS)[number];

// The purposes a user can pick. Each maps to a weighting profile (see usecases.ts).
export const USE_CASES = [
  "gaming",
  "coding",
  "editing",
  "rendering3d",
  "aiml",
  "streaming",
  "office",
] as const;
export type UseCase = (typeof USE_CASES)[number];

export const USE_CASE_META: Record<UseCase, { label: string; blurb: string; icon: string }> = {
  gaming: { label: "Gaming", blurb: "High FPS, smooth frames", icon: "gamepad" },
  coding: { label: "Coding / Dev", blurb: "Compile fast, many tabs & VMs", icon: "code" },
  editing: { label: "Video Editing", blurb: "4K timelines, quick exports", icon: "clapperboard" },
  rendering3d: { label: "3D & Rendering", blurb: "Blender, CAD, GPU render", icon: "box" },
  aiml: { label: "AI / ML", blurb: "Train & run models locally", icon: "brain" },
  streaming: { label: "Streaming", blurb: "Play + broadcast at once", icon: "radio" },
  office: { label: "Office / General", blurb: "Everyday, browsing, docs", icon: "briefcase" },
};

// List-type / category-specific fields live in Component.specs (Json).
export interface ComponentSpecs {
  // cpu
  cores?: number;
  threads?: number;
  baseClockGhz?: number;
  boostClockGhz?: number;
  integratedGraphics?: boolean;
  memoryTypeSupport?: string[]; // e.g. ["DDR5"]
  // motherboard
  memorySlots?: number;
  maxMemoryGb?: number;
  m2Slots?: number;
  chipset?: string;
  formFactorSupport?: string[]; // case: which board sizes it fits
  // ram
  modules?: string; // "2x16GB"
  // gpu
  vramGb?: number;
  recommendedPsuW?: number;
  // psu
  efficiency?: string; // "80+ Gold"
  modular?: string; // "Full" | "Semi" | "No"
  // storage
  readSpeedMbps?: number;
  // case
  maxGpuLengthMm?: number;
  maxCoolerHeightMm?: number;
  // cooler
  socketSupport?: string[]; // sockets this cooler mounts on
  coolerType?: string; // "Air" | "AIO"
  radiatorMm?: number;
  // free-form
  [key: string]: unknown;
}

// A component as used by the engine (Prisma row + typed specs).
export interface PartInput {
  id: string;
  slug: string;
  category: Category;
  brand: string;
  name: string;
  price: number; // smallest currency unit
  imageUrl?: string | null;
  socket?: string | null;
  formFactor?: string | null;
  memoryType?: string | null;
  powerDraw?: number | null;
  wattage?: number | null;
  lengthMm?: number | null;
  heightMm?: number | null;
  capacityGb?: number | null;
  speedMhz?: number | null;
  iface?: string | null;
  pcieGen?: number | null;
  perfScore: number;
  aesthetic: Aesthetic;
  tdpRating?: number | null;
  specs?: ComponentSpecs | null;
}

// An optional add-on product (monitor / keyboard / mouse / headset).
export interface Peripheral {
  id: string;
  slug: string;
  category: PeripheralCategory;
  brand: string;
  name: string;
  price: number;
  imageUrl?: string | null;
  perfScore: number;
  aesthetic: Aesthetic;
  specs?: ComponentSpecs | null;
}
