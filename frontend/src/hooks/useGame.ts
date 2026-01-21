import { useEffect, useCallback, useRef } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { loadEventPool, checkForEvent } from '@/lib/gameEngine'

export function useGameLoop() {
  const {
    tick,
    addEvent,
    heat,
    suspicion,
    isFinished,
    isPaused,
  } = useGameStore()

  const tickRef = useRef<NodeJS.Timeout | null>(null)
  const eventCheckRef = useRef<NodeJS.Timeout | null>(null)

  const startLoop = useCallback(async () => {
    await loadEventPool()

    // Clear any existing intervals
    if (tickRef.current) clearInterval(tickRef.current)
    if (eventCheckRef.current) clearInterval(eventCheckRef.current)

    // Price tick every second
    tickRef.current = setInterval(() => {
      tick()
    }, 1000)

    // Event check every 5 seconds
    eventCheckRef.current = setInterval(() => {
      const event = checkForEvent(heat, suspicion)
      if (event) {
        addEvent(event)
      }
    }, 5000)
  }, [tick, addEvent, heat, suspicion])

  const stopLoop = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current)
      tickRef.current = null
    }
    if (eventCheckRef.current) {
      clearInterval(eventCheckRef.current)
      eventCheckRef.current = null
    }
  }, [])

  useEffect(() => {
    if (isFinished) {
      stopLoop()
    }
  }, [isFinished, stopLoop])

  useEffect(() => {
    return () => {
      stopLoop()
    }
  }, [stopLoop])

  return {
    startLoop,
    stopLoop,
    isPaused,
    isFinished,
  }
}

export function useGameStats() {
  const {
    config,
    price,
    mc,
    holders,
    heat,
    suspicion,
    devWallet,
    ratWallets,
    elapsedTime,
    peakMc,
    peakHolders,
    peakHeat,
    peakSuspicion,
  } = useGameStore()

  const totalSupply = 1_000_000_000
  const totalTokens = devWallet.tokens + ratWallets.reduce((sum, w) => sum + w.tokens, 0)
  const totalTokenValue = totalTokens * price
  const totalBnb = devWallet.balance + ratWallets.reduce((sum, w) => sum + w.balance, 0)
  const totalAssets = totalBnb + totalTokenValue
  const initialBnb = config?.initialBnb || 0
  const profit = totalAssets - initialBnb
  const roi = initialBnb > 0 ? (profit / initialBnb) * 100 : 0
  const holdingPercentage = (totalTokens / totalSupply) * 100

  return {
    price,
    mc,
    holders,
    heat,
    suspicion,
    totalAssets,
    totalBnb,
    totalTokenValue,
    totalTokens,
    profit,
    roi,
    holdingPercentage,
    elapsedTime,
    peakMc,
    peakHolders,
    peakHeat,
    peakSuspicion,
  }
}
