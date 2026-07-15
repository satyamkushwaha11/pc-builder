import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RigForge — AI PC Builder | Guaranteed-Compatible Custom PC Builds",
    template: "%s · RigForge",
  },
  description:
    "Build a custom PC online in seconds. Set your budget and use case (gaming, editing, coding, AI) and RigForge's engine designs 3 guaranteed-compatible builds from 2,000+ components — with live prices, a 3D preview and buy links.",
  keywords: [
    "PC builder", "custom PC", "build a PC online", "gaming PC builder", "PC part picker India",
    "compatible PC build", "budget gaming PC", "AI PC builder", "PC configurator", "custom computer build",
  ],
  applicationName: "RigForge",
  authors: [{ name: "RigForge" }],
  creator: "RigForge",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "RigForge",
    title: "RigForge — Build the perfect PC without the guesswork",
    description:
      "Set a budget, pick your use case, and get 3 tuned, guaranteed-compatible PC builds from 2,000+ parts — with a live 3D preview and buy links.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RigForge — AI PC Builder",
    description: "3 guaranteed-compatible PC builds tailored to your budget and use case, with a live 3D preview.",
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  category: "technology",
};

// Runs before paint to set the theme (stored pref → system → light) with no flash.
const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t||((window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light');document.documentElement.setAttribute('data-theme',d);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <div className="page-backdrop" aria-hidden />
        {children}
      </body>
    </html>
  );
}
