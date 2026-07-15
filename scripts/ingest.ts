// Component ingestion pipeline — the scalable path to "thousands of parts".
//
// Two modes:
//   1) AI web fetch (once you set AI_PROVIDER):
//        npx tsx scripts/ingest.ts
//      Uses getAI().fetchComponents(category) to pull real parts + specs from the web.
//   2) Bulk file import (works today, no AI needed):
//        npx tsx scripts/ingest.ts --file data/components.json [--source inventory]
//      Import a big JSON array you (or a scraper) prepared. Great for loading your
//      supplier catalogue or a one-time dump of thousands of parts.
//
// Every incoming component is validated (Zod) before it touches the DB, so bad
// data can't break the compatibility engine. Upsert is keyed by `slug`.

import { readFileSync } from "node:fs";
import { PrismaClient, Prisma } from "@prisma/client";
import { getAI } from "../src/lib/ai";
import { componentInputSchema } from "../src/lib/validation";
import { CATEGORIES } from "../src/lib/types";

const prisma = new PrismaClient();

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function collectFromFile(path: string): Promise<unknown[]> {
  const raw = JSON.parse(readFileSync(path, "utf8"));
  return Array.isArray(raw) ? raw : [raw];
}

async function collectFromAI(): Promise<unknown[]> {
  const ai = getAI();
  const all: unknown[] = [];
  for (const category of CATEGORIES) {
    process.stdout.write(`  fetching ${category}... `);
    const parts = await ai.fetchComponents(category);
    console.log(`${parts.length}`);
    all.push(...parts);
  }
  return all;
}

async function main() {
  const file = arg("file");
  const source = arg("source") ?? "market"; // seed | market | inventory
  console.log(file ? `Ingesting from file: ${file}` : "Ingesting via AI web fetch...");

  const raw = file ? await collectFromFile(file) : await collectFromAI();

  let ok = 0;
  let skipped = 0;
  for (const item of raw) {
    const parsed = componentInputSchema.safeParse(item);
    if (!parsed.success) {
      skipped++;
      console.warn(`  ⚠ skipped invalid item:`, parsed.error.issues[0]?.message);
      continue;
    }
    const { specs, ...scalar } = parsed.data;
    await prisma.component.upsert({
      where: { slug: parsed.data.slug },
      create: { ...scalar, specs: specs ? (specs as Prisma.InputJsonValue) : undefined, priceSource: source, priceUpdatedAt: new Date() },
      update: { ...scalar, specs: specs ? (specs as Prisma.InputJsonValue) : undefined, priceSource: source, priceUpdatedAt: new Date() },
    });
    ok++;
  }

  const total = await prisma.component.count();
  console.log(`\n✔ Ingest done. Imported/updated ${ok}, skipped ${skipped}. DB now has ${total} components.`);
}

main()
  .catch((e) => {
    console.error("Ingest failed:", e.message ?? e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
