// Daily market-price refresh — your "run AI once a day" job.
//
//   npx tsx scripts/refresh-prices.ts
//
// Pulls the current market price for every component via the AI provider and
// updates `marketPrice` + `price` (unless a part has its own inventory price,
// which always wins). Schedule it with cron / a GitHub Action / Vercel Cron.
//
// Until you configure AI_PROVIDER this exits with a clear message — the wiring
// is ready, it just needs a provider.

import { PrismaClient } from "@prisma/client";
import { getAI } from "../src/lib/ai";

const prisma = new PrismaClient();

async function main() {
  const ai = getAI();
  const components = await prisma.component.findMany({
    select: { id: true, slug: true, name: true, priceSource: true },
  });
  console.log(`Refreshing prices for ${components.length} components...`);

  const prices = await ai.fetchMarketPrices(components.map((c) => ({ slug: c.slug, name: c.name })));

  let updated = 0;
  for (const c of components) {
    const market = prices[c.slug];
    if (typeof market !== "number" || market <= 0) continue;
    await prisma.component.update({
      where: { id: c.id },
      data: {
        marketPrice: market,
        priceUpdatedAt: new Date(),
        // Inventory prices are authoritative — only overwrite the shown price for market/seed parts.
        ...(c.priceSource === "inventory" ? {} : { price: market, priceSource: "market" }),
      },
    });
    updated++;
  }
  console.log(`✔ Updated ${updated} market prices.`);
}

main()
  .catch((e) => {
    console.error("Price refresh failed:", e.message ?? e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
