import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format whole INR rupees, e.g. 129500 → "₹1,29,500". */
export function inr(amount: number): string {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}

/** Compact INR, e.g. 129500 → "₹1.3L", 45000 → "₹45k". */
export function inrCompact(amount: number): string {
  if (amount >= 100000) return "₹" + (amount / 100000).toFixed(amount % 100000 === 0 ? 0 : 1) + "L";
  if (amount >= 1000) return "₹" + Math.round(amount / 1000) + "k";
  return "₹" + amount;
}
