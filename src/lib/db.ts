import { PrismaClient } from "@prisma/client";
import {
  CATEGORIES,
  PERIPHERAL_CATEGORIES,
  type PartInput,
  type Peripheral,
  type Category,
  type PeripheralCategory,
  type Aesthetic,
  type ComponentSpecs,
} from "./types";

// Standard Next.js Prisma singleton (avoids exhausting connections on hot reload).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"] });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// ---- in-memory catalogue cache ----
// The catalogue is read-mostly (refreshed at most once/day by the price job), so
// each server instance loads it once and reuses it. Repeat requests skip the DB,
// turning a ~2s Neon round-trip into an instant in-memory read.
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
let partsCache: { data: PartInput[]; at: number } | null = null;
let periCache: { data: Peripheral[]; at: number } | null = null;

/** Clear the caches (call after a price/ingest refresh to serve fresh data immediately). */
export function invalidateCatalogCache() {
  partsCache = null;
  periCache = null;
}

// Load the CORE parts (the 8 engine categories) in the shape the engine expects.
export async function getAllParts(): Promise<PartInput[]> {
  if (partsCache && Date.now() - partsCache.at < CACHE_TTL_MS) return partsCache.data;
  const rows = await prisma.component.findMany({ where: { category: { in: [...CATEGORIES] } } });
  const data = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    category: r.category as Category,
    brand: r.brand,
    name: r.name,
    price: r.price,
    imageUrl: r.imageUrl,
    socket: r.socket,
    formFactor: r.formFactor,
    memoryType: r.memoryType,
    powerDraw: r.powerDraw,
    wattage: r.wattage,
    lengthMm: r.lengthMm,
    heightMm: r.heightMm,
    capacityGb: r.capacityGb,
    speedMhz: r.speedMhz,
    iface: r.iface,
    pcieGen: r.pcieGen,
    perfScore: r.perfScore,
    aesthetic: r.aesthetic as Aesthetic,
    tdpRating: r.tdpRating,
    specs: (r.specs as ComponentSpecs) ?? null,
  }));
  partsCache = { data, at: Date.now() };
  return data;
}

// Load optional peripherals (monitors, keyboards, mice, headsets).
export async function getPeripherals(): Promise<Peripheral[]> {
  if (periCache && Date.now() - periCache.at < CACHE_TTL_MS) return periCache.data;
  const rows = await prisma.component.findMany({
    where: { category: { in: [...PERIPHERAL_CATEGORIES] } },
    orderBy: { price: "asc" },
  });
  const data = rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    category: r.category as PeripheralCategory,
    brand: r.brand,
    name: r.name,
    price: r.price,
    imageUrl: r.imageUrl,
    perfScore: r.perfScore,
    aesthetic: r.aesthetic as Aesthetic,
    specs: (r.specs as ComponentSpecs) ?? null,
  }));
  periCache = { data, at: Date.now() };
  return data;
}
