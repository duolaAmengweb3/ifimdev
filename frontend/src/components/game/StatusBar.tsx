'use client'

import { useGameStore } from '@/stores/gameStore'
import { formatNumber, formatPrice, formatDuration } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface StatusBarProps {
  className?: string
}

export function StatusBar({ className }: StatusBarProps) {
  const { config, price, mc, holders, heat, suspicion, elapsedTime, isPaused } = useGameStore()

  return (
    <div className={cn('bg-[#1e293b]/80 backdrop-blur-md border border-slate-700/50 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-xl relative overflow-hidden', className)}>
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-dark-950 text-lg sm:text-2xl font-black shadow-lg shadow-primary-500/20">
            {config?.ticker?.slice(0, 1).toUpperCase() || '?'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                ${config?.ticker || '???'}
              </h1>
              {isPaused && (
                <span className="px-2 py-0.5 bg-amber-500/20 text-amber-500 text-[10px] font-bold rounded uppercase tracking-wider border border-amber-500/30">
                  暂停
                </span>
              )}
            </div>
            <p className="text-slate-400 text-xs sm:text-sm font-medium">{config?.tokenName}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-8 flex-1 md:ml-12">
          <div className="space-y-0.5 sm:space-y-1">
            <div className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest">价格</div>
            <div className="font-mono text-sm sm:text-lg text-white font-bold truncate">${formatPrice(price)}</div>
          </div>
          <div className="space-y-0.5 sm:space-y-1">
            <div className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest">市值</div>
            <div className="font-mono text-sm sm:text-lg text-white font-bold">${formatNumber(mc)}</div>
          </div>
          <div className="space-y-0.5 sm:space-y-1">
            <div className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest">持有人</div>
            <div className="font-mono text-sm sm:text-lg text-white font-bold">{holders}</div>
          </div>

          <div className="space-y-1 sm:space-y-2 hidden sm:block">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="text-slate-500">热度</span>
              <span className={cn(heat > 70 ? 'text-emerald-400' : heat > 40 ? 'text-amber-400' : 'text-rose-400')}>{heat.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(0,0,0,0.3)]',
                  heat > 70 ? 'bg-emerald-400' : heat > 40 ? 'bg-amber-400' : 'bg-rose-400'
                )}
                style={{ width: `${heat}%` }}
              />
            </div>
          </div>

          <div className="space-y-1 sm:space-y-2 hidden lg:block">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="text-slate-500">怀疑值</span>
              <span className={cn(suspicion > 70 ? 'text-rose-400' : suspicion > 40 ? 'text-amber-400' : 'text-emerald-400')}>{suspicion.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className={cn(
                  'h-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(0,0,0,0.3)]',
                  suspicion > 70 ? 'bg-rose-400' : suspicion > 40 ? 'bg-amber-400' : 'bg-emerald-400'
                )}
                style={{ width: `${suspicion}%` }}
              />
            </div>
          </div>
        </div>

        {/* Desktop running time */}
        <div className="hidden md:flex pt-4 md:pt-0 md:pl-6 md:border-l border-slate-700/50 flex-col items-end">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">运行时间</div>
          <div className="font-mono text-xl text-white font-black tabular-nums">
            {formatDuration(elapsedTime)}
          </div>
        </div>
      </div>

      {/* Mobile-only: Heat, Suspicion, and Time row */}
      <div className="sm:hidden mt-3 pt-3 border-t border-slate-700/50 grid grid-cols-3 gap-2">
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[8px] font-bold text-slate-500 uppercase">热度</span>
            <span className={cn('text-[10px] font-bold', heat > 70 ? 'text-emerald-400' : heat > 40 ? 'text-amber-400' : 'text-rose-400')}>{heat.toFixed(0)}%</span>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full transition-all duration-500 ease-out',
                heat > 70 ? 'bg-emerald-400' : heat > 40 ? 'bg-amber-400' : 'bg-rose-400'
              )}
              style={{ width: `${heat}%` }}
            />
          </div>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[8px] font-bold text-slate-500 uppercase">怀疑</span>
            <span className={cn('text-[10px] font-bold', suspicion > 70 ? 'text-rose-400' : suspicion > 40 ? 'text-amber-400' : 'text-emerald-400')}>{suspicion.toFixed(0)}%</span>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full transition-all duration-500 ease-out',
                suspicion > 70 ? 'bg-rose-400' : suspicion > 40 ? 'bg-amber-400' : 'bg-emerald-400'
              )}
              style={{ width: `${suspicion}%` }}
            />
          </div>
        </div>
        <div className="flex flex-col items-end justify-center">
          <span className="text-[8px] font-bold text-slate-500 uppercase">时间</span>
          <span className="font-mono text-xs text-white font-bold tabular-nums">{formatDuration(elapsedTime)}</span>
        </div>
      </div>
    </div>
  )
}
