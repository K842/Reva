import { clsx, ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const DECIMALS = 7
const SCALE_FACTOR = BigInt(10 ** DECIMALS)

export function formatAmount(raw: bigint, decimals = DECIMALS): string {
  const factor = BigInt(10 ** decimals)
  const whole = raw / factor
  const fraction = raw % factor
  const fractionStr = fraction.toString().padStart(decimals, "0")
  return `${whole}.${fractionStr}`
}

export function formatAddress(address: string): string {
  if (!address || address.length < 10) return address
  return `${address.slice(0, 4)}...${address.slice(-4)}`
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function sharesToTokens(
  shares: bigint,
  pricePerShare: bigint
): bigint {
  return (shares * pricePerShare) / BigInt(1_000_000)
}

export function tokensToShares(
  amount: bigint,
  pricePerShare: bigint
): bigint {
  if (pricePerShare === BigInt(0)) return BigInt(0)
  return (amount * BigInt(1000000)) / pricePerShare
}

export function parseInputAmount(value: string): bigint {
  if (!value || isNaN(Number(value))) return BigInt(0)
  const [whole, fraction = ""] = value.split(".")
  const paddedFraction = fraction.slice(0, DECIMALS).padEnd(DECIMALS, "0")
 return BigInt(whole || "0") * SCALE_FACTOR + BigInt(paddedFraction)
}