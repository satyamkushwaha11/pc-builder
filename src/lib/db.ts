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

// Load the CORE parts (the 8 engine categories) in the shape the engine expects.
export async function getAllParts(): Promise<PartInput[]> {
  const rows = await prisma.component.findMany({ where: { category: { in: [...CATEGORIES] } } });
  return rows.map((r) => ({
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
}

// Load optional peripherals (monitors, keyboards, mice, headsets).
export async function getPeripherals(): Promise<Peripheral[]> {
  const rows = await prisma.component.findMany({
    where: { category: { in: [...PERIPHERAL_CATEGORIES] } },
    orderBy: { price: "asc" },
  });
  return rows.map((r) => ({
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
}
