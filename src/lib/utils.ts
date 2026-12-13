import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortAddr(addr: string | null | undefined) {
  if (!addr) return "—";
  if (addr === "0x0000000000000000000000000000000000000000") return "not set";
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}
