const BASE = 'AED'

// Simple static rates; replace with live provider if needed.
const RATES: Record<string, number> = {
  AED: 1,
  USD: 0.27,
  EUR: 0.25,
  GBP: 0.21,
}

export function getFxRate(from: string, to: string): number {
  const fromRate = RATES[from] ?? 1
  const toRate   = RATES[to]   ?? 1
  // normalize to base
  return (toRate / fromRate) || 1
}

export function convert(amount: number, from: string, to: string): number {
  return Math.round(amount * getFxRate(from, to) * 100) / 100
}

export function supportedCurrencies(): string[] {
  return Object.keys(RATES)
}
