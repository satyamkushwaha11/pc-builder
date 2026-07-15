import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, ArrowLeft, ShieldCheck, Info } from "lucide-react";
import { prisma } from "@/lib/db";
import { Nav } from "@/components/Nav";
import { ComponentImage } from "@/components/ComponentImage";
import { buyLink } from "@/lib/retailers";
import { inr } from "@/lib/utils";
import {
  CATEGORIES,
  CATEGORY_META,
  PERIPHERAL_CATEGORIES,
  PERIPHERAL_META,
} from "@/lib/types";

export const runtime = "nodejs";

const coreSet = new Set<string>(CATEGORIES);
const periSet = new Set<string>(PERIPHERAL_CATEGORIES);

function labelFor(category: string): string {
  return (
    (CATEGORY_META as Record<string, { label: string }>)[category]?.label ??
    (PERIPHERAL_META as Record<string, { label: string }>)[category]?.label ??
    category
  );
}

export async function generateMetadata({ params }: { params: Promise<{ shareId: string }> }): Promise<Metadata> {
  const { shareId } = await params;
  const build = await prisma.build.findUnique({ where: { shareId }, select: { tier: true } });
  const tier = build ? build.tier.charAt(0).toUpperCase() + build.tier.slice(1) : "Custom";
  return {
    title: `${tier} PC build order`,
    description: `Your ${tier.toLowerCase()} guaranteed-compatible PC build with live purchase links for every part.`,
    robots: { index: false, follow: false }, // personal builds shouldn't be indexed
  };
}

export default async function OrderPage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;

  const build = await prisma.build.findUnique({
    where: { shareId },
    include: { parts: { include: { component: true } } },
  });
  if (!build) notFound();

  const items = build.parts.map((bp) => bp.component);
  const core = items
    .filter((c) => coreSet.has(c.category))
    .sort((a, b) => (CATEGORY_META as Record<string, { order: number }>)[a.category].order - (CATEGORY_META as Record<string, { order: number }>)[b.category].order);
  const peripherals = items.filter((c) => periSet.has(c.category));

  const coreTotal = core.reduce((s, c) => s + c.price, 0);
  const periTotal = peripherals.reduce((s, c) => s + c.price, 0);
  const grand = coreTotal + periTotal;

  const Row = ({ c }: { c: (typeof items)[number] }) => (
    <div className="flex items-center gap-4 card p-3.5">
      <ComponentImage
        category={c.category}
        brand={c.brand}
        name={c.name}
        imageUrl={c.imageUrl}
        className="h-16 w-16 shrink-0 rounded-xl"
        iconClassName="h-7 w-7"
      />
      <div className="min-w-0 flex-1">
        <div className="text-xs uppercase tracking-wider text-faint">{labelFor(c.category)}</div>
        <div className="truncate font-medium">{c.name}</div>
        <div className="text-sm text-muted">{c.brand} · {inr(c.price)}</div>
      </div>
      {(() => {
        const l = buyLink(c.brand, c.name, c.affiliateUrl);
        return (
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg brand-gradient px-4 py-2 text-sm font-medium text-white transition-transform hover:scale-[1.03] active:scale-95"
          >
            {l.label} <ExternalLink className="h-3.5 w-3.5" />
          </a>
        );
      })()}
    </div>
  );

  return (
    <>
      <Nav />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pt-28 pb-24 sm:pt-32">
        <Link href="/build" className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg">
          <ArrowLeft className="h-4 w-4" /> Back to builder
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Order your build</h1>
            <p className="mt-2 text-muted">
              Your <span className="capitalize text-fg">{build.tier}</span> build · {core.length} components
              {peripherals.length > 0 && ` + ${peripherals.length} add-ons`}
            </p>
          </div>
          <div className="card px-5 py-3 text-right">
            <div className="text-xs text-faint">Estimated total</div>
            <div className="text-2xl font-semibold text-gradient-brand">{inr(grand)}</div>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2 rounded-xl border border-cyan/20 bg-cyan/5 px-4 py-3 text-sm text-muted">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan" />
          <p>
            Each button opens a live search on that retailer — prices are current market estimates and finalise on the
            store. Buy each part, or check out the whole list. (Full one-click checkout with assembled shipping is coming.)
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_18rem]">
          {/* Parts */}
          <div className="space-y-6">
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-faint">Core components</h2>
              <div className="space-y-2.5">
                {core.map((c) => (
                  <Row key={c.id} c={c} />
                ))}
              </div>
            </section>

            {peripherals.length > 0 && (
              <section>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-faint">Peripherals</h2>
                <div className="space-y-2.5">
                  {peripherals.map((c) => (
                    <Row key={c.id} c={c} />
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Summary */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card p-5">
              <h3 className="mb-4 font-semibold">Summary</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Components ({core.length})</dt>
                  <dd className="font-medium">{inr(coreTotal)}</dd>
                </div>
                {peripherals.length > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Peripherals ({peripherals.length})</dt>
                    <dd className="font-medium">{inr(periTotal)}</dd>
                  </div>
                )}
                <div className="my-2 border-t border-line" />
                <div className="flex justify-between text-base">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-semibold text-gradient-brand">{inr(grand)}</dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald/20 bg-emerald/5 px-3 py-2 text-xs text-emerald">
                <ShieldCheck className="h-4 w-4" /> Compatibility guaranteed
              </div>

              <p className="mt-3 text-[0.7rem] leading-relaxed text-faint">
                Shareable link — bookmark this page to return to your parts list anytime.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
