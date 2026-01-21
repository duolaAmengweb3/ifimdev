import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number, decimals = 2): string {
  if (num >= 1_000_000_000) {
    return (num / 1_000_000_000).toFixed(decimals) + 'B'
  }
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(decimals) + 'M'
  }
  if (num >= 1_000) {
    return (num / 1_000).toFixed(decimals) + 'K'
  }
  return num.toFixed(decimals)
}

export function formatBnb(num: number): string {
  return num.toFixed(4) + ' BNB'
}

export function formatPercent(num: number): string {
  const sign = num >= 0 ? '+' : ''
  return sign + num.toFixed(2) + '%'
}

export function formatPrice(price: number): string {
  if (price < 0.000001) {
    return price.toExponential(4)
  }
  return price.toFixed(10).replace(/\.?0+$/, '')
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15)
}
