// Smoke test for the recommendation engine against the seeded DB.
import { getAllParts } from "../src/lib/db";
import { recommend, type BuildRequest } from "../src/lib/engine";
import { CATEGORIES } from "../src/lib/types";

const rupee = (x: number) => "₹" + x.toLocaleString("en-IN");

const scenarios: { label: string; req: BuildRequest }[] = [
  { label: "Gaming, ₹80,000, RGB", req: { budget: 80000, useCases: ["gaming"], aesthetic: "rgb" } },
  { label: "Coding, ₹60,000", req: { budget: 60000, useCases: ["coding"] } },
  { label: "Editing + Gaming, ₹1,50,000, white", req: { budget: 150000, useCases: ["editing", "gaming"], aesthetic: "white" } },
  { label: "Office, ₹35,000 (iGPU ok)", req: { budget: 35000, useCases: ["office"] } },
  { label: "AI/ML, ₹2,00,000", req: { budget: 200000, useCases: ["aiml"] } },
  { label: "No budget, gaming", req: { useCases: ["gaming"] } },
];

async function main() {
  const parts = await getAllParts();
  console.log(`Loaded ${parts.length} parts.\n`);

  for (const { label, req } of scenarios) {
    console.log(`\n══════ ${label} ══════`);
    const rec = recommend(parts, req);
    if (rec.meta.notes.length) console.log("notes:", rec.meta.notes.join(" "));
    for (const b of rec.builds) {
      const errs = b.issues.filter((i) => i.level === "error");
      console.log(
        `\n  [${b.tier.toUpperCase()}] ${rupee(b.totalPrice)} · score ${b.score} · ${b.estimates.wattageDraw}W draw / ${b.estimates.recommendedPsuW}W PSU rec` +
          (errs.length ? ` · ❌ ${errs.length} ERRORS` : " · ✅ compatible"),
      );
      for (const c of CATEGORIES) {
        const p = b.parts[c];
        if (p) console.log(`     ${c.padEnd(12)} ${p.name}  (${rupee(p.price)})`);
      }
      for (const i of b.issues) console.log(`     ${i.level === "error" ? "❌" : "⚠️ "} ${i.message}`);
      if (b.estimates.bottleneck) console.log(`     ⚖️  ${b.estimates.bottleneck}`);
    }
    if (rec.nudge) {
      console.log(`\n  💡 NUDGE: +${rupee(rec.nudge.extraCost)} → +${rec.nudge.gainPct}% performance`);
      for (const ch of rec.nudge.changes) console.log(`     ${ch.category}: ${ch.from} → ${ch.to}`);
    }
  }
}

main().then(() => process.exit(0));
