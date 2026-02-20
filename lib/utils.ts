import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatNumber = (value: number, fractionDigits = 0) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: fractionDigits }).format(value);

export const parseNumber = (value: unknown) => {
  if (typeof value === "number") return value;
  if (!value) return 0;
  const normalized = String(value).replace(/\s/g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
};
