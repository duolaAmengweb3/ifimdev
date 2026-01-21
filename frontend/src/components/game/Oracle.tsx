'use client'

import { useGameStore } from '@/stores/gameStore'
import { getOracle } from '@/lib/gameEngine'
import { cn } from '@/lib/utils'
import { BrainCircuit, TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface OracleProps {
  className?: string
}

export function Oracle({ className }: OracleProps) {
  const { heat, suspicion, price, peakMc, devWallet, ratWallets } = useGameStore()

  const totalSupply = 1_000_000_000
  const peakPrice = (peakMc || 0) / totalSupply
  const totalTokens = devWallet.tokens + ratWallets.reduce((sum, w) => sum + w.tokens, 0)
  const holdingPercentage = (totalTokens / totalSupply) * 100

  const advice = getOracle(heat, suspicion, price, peakPrice, holdingPercentage)

  const sentimentStyles = {
    bullish: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400',
    bearish: 'border-rose-500/30 bg-rose-500/5 text-rose-400',
    neutral: 'border-amber-500/30 bg-amber-500/5 text-amber-400',
  }

  const SentimentIcon = {
    bullish: TrendingUp,
    bearish: TrendingDown,
    neutral: Minus,
  }[advice.sentiment]

  const sentimentLabels = {
    bullish: '极度看涨',
    bearish: '建议撤职',
    neutral: '中性观察',
  }

  return (
    <div className={cn(
      'relative p-6 rounded-2xl border backdrop-blur-sm transition-all duration-500 overflow-hidden',
      sentimentStyles[advice.sentiment],
      className
    )}>
      {/* Abstract background element */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-current opacity-[0.03] rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />

      <div className="relative flex items-start gap-4">
        <div className="p-3 bg-white/5 rounded-xl border border-white/10 shadow-inner">
          <BrainCircuit size={24} className="opacity-80" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <h3 className="font-black text-xs uppercase tracking-[0.2em] opacity-80 text-white">AI 操盘先知 (Alpha Oracle)</h3>
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold">
              <SentimentIcon size={12} />
              <span className="uppercase">{sentimentLabels[advice.sentiment]}</span>
            </div>
          </div>

          <p className="text-base font-bold text-white leading-relaxed mb-3">
            {advice.message}
          </p>

          {advice.suggestedAction && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/20 border border-white/5 text-xs text-slate-200 font-medium">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">操盘策略:</span>
              {advice.suggestedAction}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
