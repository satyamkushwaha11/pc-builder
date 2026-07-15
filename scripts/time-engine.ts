import { getAllParts } from "../src/lib/db";
import { recommend } from "../src/lib/engine";
import type { UseCase } from "../src/lib/types";

async function main() {
  const parts = await getAllParts();
  console.log(`core parts: ${parts.length}\n`);
  const cases: UseCase[][] = [["gaming"], ["coding"], ["editing"], ["aiml"], ["office"], ["gaming", "editing"]];
  for (const uc of cases) {
    const t = process.hrtime.bigint();
    const r = recommend(parts, { budget: 90000, useCases: uc, aesthetic: "rgb" });
    const ms = Number(process.hrtime.bigint() - t) / 1e6;
    const errs = r.builds.reduce((s, b) => s + b.issues.filter((i) => i.level === "error").length, 0);
    const mono = r.builds.every((b, i) => i === 0 || b.score >= r.builds[i - 1].score);
    console.log(
      uc.join("+").padEnd(16),
      `${ms.toFixed(0)}ms`.padStart(7),
      "|",
      r.builds.map((b) => `${b.tier[0]}:₹${b.totalPrice}/s${b.score}`).join(" "),
      `| err:${errs} mono:${mono}`,
    );
  }
}
main().then(() => process.exit(0));
