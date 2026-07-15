// One simple "Buy" link per product.
//
// • If the component has a real product URL (`affiliateUrl`) — from your inventory
//   or the ingestion pipeline — that SPECIFIC product page is linked directly.
// • Otherwise we fall back to a single best-effort Amazon link.
//
// ─────────────────────────── AFFILIATE / COMMISSIONS ───────────────────────────
// Set your affiliate tag in .env to earn on every purchase:
//   NEXT_PUBLIC_AMAZON_TAG=yourtag-21          (Amazon Associates India)
// The tag rides along on the outgoing link, so any sale is credited to you.
// To make links point at the EXACT product (not a fallback), load real product
// URLs into each component's `affiliateUrl` — see the note at the bottom.

const AMAZON_TAG = process.env.NEXT_PUBLIC_AMAZON_TAG;

export interface BuyLink {
  url: string;
  label: string;
  specific: boolean; // true = direct product page, false = fallback
}

function withParam(base: string, key: string, value?: string): string {
  if (!value) return base;
  return base + (base.includes("?") ? "&" : "?") + `${key}=${encodeURIComponent(value)}`;
}

export function buyLink(brand: string, name: string, affiliateUrl?: string | null): BuyLink {
  // A real per-product / affiliate deep link is always preferred.
  if (affiliateUrl) return { url: affiliateUrl, label: "Buy now", specific: true };

  const q = encodeURIComponent(`${brand} ${name}`.replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim());
  return {
    url: withParam(`https://www.amazon.in/s?k=${q}`, "tag", AMAZON_TAG),
    label: "Buy on Amazon",
    specific: false,
  };
}

// ─────────────────────── Getting DIRECT product links + commissions ───────────────────────
// 1) Amazon Associates India — https://affiliate-program.amazon.in — free signup,
//    gives you a tag like "rigforge-21" (put it in .env as NEXT_PUBLIC_AMAZON_TAG).
//    Their Product Advertising API returns exact product URLs + images + prices —
//    the ingestion pipeline can call it to fill `affiliateUrl` and `imageUrl` per part.
// 2) Your own inventory — when you stock a part, save its product-page URL to
//    `affiliateUrl` (and image to `imageUrl`); this function then links straight to it.
// 3) Partner networks (Cuelinks / EarnKaro / Admitad) — one dashboard covering
//    Amazon, Flipkart and PC stores, returning trackable direct product links.
