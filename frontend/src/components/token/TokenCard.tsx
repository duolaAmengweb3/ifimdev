'use client'

import Link from 'next/link'
import { formatNumber, formatPercent } from '@/lib/utils'
import { NARRATIVES, MC_TIERS } from '@/lib/constants'

interface TokenCardProps {
  id: string
  tokenName: string
  ticker: string
  narrative: string[]
  initialMcTier: string
  status: string
  initialBnb: number
  peakMc?: number | null
  finalMc?: number | null
  roi?: number | null
  createdAt: string
  creatorName?: string
}

export function TokenCard({
  id,
  tokenName,
  ticker,
  narrative,
  initialMcTier,
  status,
  initialBnb,
  peakMc,
  roi,
  createdAt,
  creatorName,
}: TokenCardProps) {
  const isPlaying = status === 'PLAYING'

  const narrativeLabels = narrative
    .map(n => NARRATIVES.find(item => item.id === n)?.label)
    .filter(Boolean)
    .slice(0, 2)

  // Dynamic border calculation
  const borderClass = isPlaying
    ? "border-[#ADFF00] shadow-[0_0_15px_rgba(173,255,0,0.15)] bg-[#1e293b]"
    : "border-slate-700 hover:border-slate-500 bg-[#0f172a]";

  return (
    <Link href={isPlaying ? `/game/${id}` : `/result/${id}`}>
      <div className={`rounded-lg sm:rounded-xl overflow-hidden card-interaction relative group h-full flex flex-col ${borderClass}`}>

        {/* Header - Ticker & Status */}
        <div className="p-3 sm:p-5 pb-0 flex justify-between items-start">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className={`w-9 h-9 sm:w-12 sm:h-12 rounded-md sm:rounded-lg flex items-center justify-center text-base sm:text-xl font-black font-display bg-slate-800 border border-slate-700 text-white group-hover:bg-[#ADFF00] group-hover:text-black transition-colors duration-300`}>
              {ticker.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-lg text-white leading-none mb-0.5 sm:mb-1">${ticker}</h3>
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium truncate max-w-[60px] sm:max-w-[100px]">{tokenName}</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            {isPlaying ? (
              <span className="inline-flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-lime-900/30 border border-lime-500/30 text-[8px] sm:text-[10px] font-bold text-[#ADFF00] tracking-wider">
                <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#ADFF00] animate-pulse" />
                进行中
              </span>
            ) : (
              <span className="px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-slate-800 border border-slate-700 text-[8px] sm:text-[10px] font-bold text-slate-500 tracking-wider">
                已结束
              </span>
            )}
          </div>
        </div>

        {/* Data Grid */}
        <div className="p-3 sm:p-5 grid grid-cols-2 gap-x-2 sm:gap-x-4 gap-y-2 sm:gap-y-4 flex-grow content-start">

          {/* ROI Section */}
          <div className="col-span-2 p-2 sm:p-3 rounded-md sm:rounded-lg bg-slate-900/50 border border-slate-800 flex items-center justify-between">
            <span className="text-[9px] sm:text-[10px] text-slate-500 font-bold">ROI</span>
            {roi !== null && roi !== undefined ? (
              <span className={`text-sm sm:text-lg font-mono font-bold tracking-tight ${roi >= 0 ? 'text-[#ADFF00] glow-text-primary' : 'text-orange-500'}`}>
                {roi > 0 && '+'}{formatPercent(roi)}
              </span>
            ) : (
              <span className="text-slate-600 font-mono text-sm">--</span>
            )}
          </div>

          <div>
            <span className="block text-[9px] sm:text-[10px] text-slate-500 font-bold mb-0.5 sm:mb-1">最高市值</span>
            <span className="text-xs sm:text-sm text-slate-200 font-mono font-medium">
              {peakMc ? `$${formatNumber(peakMc)}` : '-'}
            </span>
          </div>

          <div className="text-right">
            <span className="block text-[9px] sm:text-[10px] text-slate-500 font-bold mb-0.5 sm:mb-1">池子</span>
            <span className="text-xs sm:text-sm text-slate-200 font-mono font-medium">{initialBnb} BNB</span>
          </div>
        </div>

        {/* Narratives & Progress */}
        <div className="p-3 sm:p-5 pt-0 mt-auto space-y-2 sm:space-y-4">

          {isPlaying && (
            <div className="space-y-1 sm:space-y-1.5">
              <div className="flex justify-between text-[9px] sm:text-[10px] font-bold text-slate-500">
                <span>进度</span>
                <span className="text-[#ADFF00]">60%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill w-[60%]" />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-1 sm:gap-2">
            {narrativeLabels.slice(0, 1).map((label, i) => (
              <span key={i} className="px-1.5 sm:px-2 py-0.5 sm:py-1 rounded text-[8px] sm:text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                {label}
              </span>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-2 sm:pt-3 flex justify-between text-[8px] sm:text-[10px] font-bold text-slate-500">
            <span className="truncate max-w-[60px] sm:max-w-none">{creatorName || '匿名'}</span>
            <span>{new Date(createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Hover Highlight */}
        <div className="absolute inset-x-0 bottom-0 h-0.5 sm:h-1 bg-[#ADFF00] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>
    </Link>
  )
}
