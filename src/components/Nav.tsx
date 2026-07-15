"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function Nav() {
  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div className="mx-auto mt-3 flex max-w-6xl items-center justify-between gap-4 rounded-2xl px-4 py-2.5 glass sm:px-5">
        <Link href="/" className="transition-opacity hover:opacity-80">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
          <a href="/#how" className="transition-colors hover:text-fg">How it works</a>
          <a href="/#features" className="transition-colors hover:text-fg">Features</a>
          <a href="/#ai" className="transition-colors hover:text-fg">AI</a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/build" className="btn btn-primary group rounded-xl px-4 py-2 text-sm">
            Start building
            <span className="transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
