'use client'

import type { GameEvent } from '@/types'
import { cn } from '@/lib/utils'
import { Bell, Zap, TrendingUp, TrendingDown, AlertTriangle, Users, Newspaper } from 'lucide-react'

interface EventFeedProps {
  events: GameEvent[]
  className?: string
}

const eventIcons: Record<string, any> = {
  kol_call: Users,
  whale_buy: TrendingUp,
  whale_sell: TrendingDown,
  fud: AlertTriangle,
  news: Newspaper,
  rug_alert: Zap,
  competition: Bell,
}

const eventColors: Record<string, string> = {
  kol_call: 'border-emerald-500/50 bg-emerald-500/5 text-emerald-400',
  whale_buy: 'border-emerald-500/50 bg-emerald-500/5 text-emerald-400',
  whale_sell: 'border-rose-500/50 bg-rose-500/5 text-rose-400',
  fud: 'border-rose-500/50 bg-rose-500/5 text-rose-400',
  news: 'border-blue-500/50 bg-blue-500/5 text-blue-400',
  rug_alert: 'border-rose-500/50 bg-rose-500/5 text-rose-400',
  competition: 'border-amber-500/50 bg-amber-500/5 text-amber-400',
}

export function EventFeed({ events, className }: EventFeedProps) {
  // 默认只显示最新的 10 条
  const displayEvents = [...events].reverse().slice(0, 10)

  return (
    <div className={cn('bg-[#0B1120]/30 rounded-2xl border border-slate-800/50 overflow-hidden', className)}>
      <div className="overflow-y-auto max-h-[300px] scrollbar-thin scrollbar-thumb-slate-800">
        {displayEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-slate-600">
            <Bell size={18} className="mb-2 opacity-20" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-center">暂无市场情报</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/20">
            {displayEvents.map((event) => {
              const Icon = eventIcons[event.type] || Bell
              return (
                <div
                  key={event.id}
                  className="flex items-start gap-3 p-3.5 hover:bg-white/[0.02] transition-colors group"
                >
                  <div className={cn('p-1.5 rounded-lg shrink-0 opacity-70 group-hover:opacity-100 transition-opacity', eventColors[event.type]?.split(' ')[2] || 'bg-slate-800 text-slate-400')}>
                    <Icon size={14} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2 mb-0.5">
                      <div className="font-bold text-[13px] text-slate-200 truncate group-hover:text-white transition-colors">
                        {event.title}
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500 leading-normal group-hover:text-slate-400 transition-colors">
                      {event.description}
                    </div>

                    <div className="flex flex-wrap gap-2 mt-2">
                      {event.effect.heat !== undefined && (
                        <span className={cn(
                          'text-[9px] font-black uppercase tracking-wider',
                          event.effect.heat > 0 ? 'text-emerald-500' : 'text-rose-500'
                        )}>
                          热度 {event.effect.heat > 0 ? '+' : ''}{event.effect.heat}
                        </span>
                      )}
                      {event.effect.suspicion !== undefined && (
                        <span className="text-[9px] font-black uppercase tracking-wider text-amber-500">
                          风险 +{event.effect.suspicion}
                        </span>
                      )}
                      {event.effect.priceMultiplier !== undefined && (
                        <span className={cn(
                          'text-[9px] font-black uppercase tracking-wider',
                          event.effect.priceMultiplier > 1 ? 'text-emerald-500' : 'text-rose-500'
                        )}>
                          价格 {event.effect.priceMultiplier > 1 ? '+' : ''}{((event.effect.priceMultiplier - 1) * 100).toFixed(0)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      {events.length > 10 && (
        <div className="px-4 py-2 bg-slate-900/50 border-t border-slate-800/50 text-center">
          <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">显示最新的 10 条市场信号</span>
        </div>
      )}
    </div>
  )
}
