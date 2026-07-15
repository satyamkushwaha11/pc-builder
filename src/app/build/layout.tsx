import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Build your PC",
  description:
    "Describe your dream PC or set a budget and use case — RigForge designs 3 guaranteed-compatible builds (Value, Balanced, Performance) with a live 3D preview and a smart 'spend a little more' nudge.",
  alternates: { canonical: "/build" },
};

export default function BuildLayout({ children }: { children: React.ReactNode }) {
  return children;
}
