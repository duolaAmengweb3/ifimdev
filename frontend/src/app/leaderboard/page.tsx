'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import * as api from '@/lib/api'
import { formatNumber, formatPercent } from '@/lib/utils'
import type { Game } from '@/types'

type SortOption = 'mc' | 'roi' | 'profit'

export default function LeaderboardPage() {
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [sortBy, setSortBy] = useState<SortOption>('mc')

  useEffect(() => {
    async function loadGames() {
      try {
        const data = await api.getPublicGames()
        setGames(data.filter((g: Game) => g.status === 'FINISHED'))
      } catch (error) {
        console.error('Failed to load games:', error)
      } finally {
        setIsLoading(false)
      }
    }
    loadGames()
  }, [])

  const sortedGames = [...games].sort((a, b) => {
    if (sortBy === 'mc') return (b.peakMc || 0) - (a.peakMc || 0)
    if (sortBy === 'roi') return (b.roi || 0) - (a.roi || 0)
    if (sortBy === 'profit') return (b.profit || 0) - (a.profit || 0)
    return 0
  })

  const getRankBadge = (index: number) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return `#${index + 1}`
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black mb-2 text-white font-display">排行榜</h1>
        <p className="text-slate-400">按市值、ROI 或利润排名的代币</p>
      </div>

      {/* Sort Options */}
      <div className="flex gap-2 mb-6 bg-[#1e293b]/50 p-2 rounded-xl w-fit">
        {[
          { value: 'mc', label: '市值' },
          { value: 'roi', label: 'ROI' },
          { value: 'profit', label: '利润' },
        ].map(option => (
          <button
            key={option.value}
            onClick={() => setSortBy(option.value as SortOption)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              sortBy === option.value
                ? 'bg-[#ADFF00] text-slate-950'
                : 'text-slate-400 hover:text-white hover:bg-slate-700'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : sortedGames.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-slate-700 rounded-2xl">
          <div className="text-4xl mb-4 opacity-30">🏆</div>
          <p className="text-slate-500 font-bold mb-2">暂无排行数据</p>
          <p className="text-slate-600 text-sm">完成游戏后即可上榜</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedGames.map((game, index) => (
            <Link key={game.id} href={`/result/${game.id}`}>
              <div className={`p-5 rounded-xl border transition-all hover:border-[#ADFF00]/50 cursor-pointer ${
                index < 3 ? 'bg-[#1e293b] border-slate-700' : 'bg-slate-900/50 border-slate-800'
              }`}>
                <div className="flex items-center gap-4">
                  {/* Rank */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold ${
                    index === 0 ? 'bg-yellow-500/20 text-yellow-400 text-2xl' :
                    index === 1 ? 'bg-slate-400/20 text-slate-300 text-2xl' :
                    index === 2 ? 'bg-orange-500/20 text-orange-400 text-2xl' :
                    'bg-slate-800 text-slate-500 text-sm'
                  }`}>
                    {getRankBadge(index)}
                  </div>

                  {/* Token Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-white">${game.ticker}</span>
                      <span className="text-xs text-slate-500">{game.tokenName}</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      by {(game as any).creatorName || '匿名'}
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-6 text-right">
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold mb-1">最高市值</div>
                      <div className="text-sm font-mono font-bold text-white">
                        ${formatNumber(game.peakMc || 0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold mb-1">ROI</div>
                      <div className={`text-sm font-mono font-bold ${(game.roi || 0) >= 0 ? 'text-[#ADFF00]' : 'text-orange-500'}`}>
                        {formatPercent(game.roi || 0)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold mb-1">利润</div>
                      <div className={`text-sm font-mono font-bold ${(game.profit || 0) >= 0 ? 'text-[#ADFF00]' : 'text-orange-500'}`}>
                        {(game.profit || 0).toFixed(2)} BNB
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
