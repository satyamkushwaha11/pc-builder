import { z } from "zod";
import { ALL_CATEGORIES, USE_CASES, AESTHETICS } from "./types";

// Validates a component before it enters the DB (ingestion / bulk import / AI fetch).
export const componentInputSchema = z.object({
  slug: z.string().min(2),
  category: z.enum(ALL_CATEGORIES),
  brand: z.string().min(1),
  name: z.string().min(1),
  imageUrl: z.string().url().optional(), // real product photo — flows straight to the card
  price: z.number().int().positive(),
  perfScore: z.number().int().min(0).max(100).default(50),
  aesthetic: z.enum(AESTHETICS).default("neutral"),
  socket: z.string().optional(),
  formFactor: z.string().optional(),
  memoryType: z.string().optional(),
  powerDraw: z.number().int().optional(),
  wattage: z.number().int().optional(),
  lengthMm: z.number().int().optional(),
  heightMm: z.number().int().optional(),
  capacityGb: z.number().int().optional(),
  speedMhz: z.number().int().optional(),
  iface: z.string().optional(),
  pcieGen: z.number().int().optional(),
  tdpRating: z.number().int().optional(),
  specs: z.record(z.string(), z.unknown()).optional(),
});
export type ComponentInput = z.infer<typeof componentInputSchema>;

// Validates a build request coming from the UI / API.
export const buildRequestSchema = z.object({
  budget: z.number().int().positive().optional(),
  useCases: z.array(z.enum(USE_CASES)).default([]),
  aesthetic: z.enum(AESTHETICS).optional(),
  minRamGb: z.number().int().optional(),
});
export type BuildRequestInput = z.infer<typeof buildRequestSchema>;
