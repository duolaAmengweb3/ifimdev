'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { TokenCard } from '@/components/token/TokenCard'
import { Button } from '@/components/ui/Button'
import { BannerCarousel } from '@/components/home/BannerCarousel'
import * as api from '@/lib/api'
import type { Game } from '@/types'

type SortOption = 'newest' | 'roi' | 'mc'
type FilterOption = 'all' | 'live' | 'ended'

export default function LaunchpadPage() {
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [filterBy, setFilterBy] = useState<FilterOption>('all')

  useEffect(() => {
    async function loadGames() {
      try {
        const data = await api.getPublicGames()
        setGames(data)
      } catch (error) {
        console.error('Failed to load games:', error)
      } finally {
        setIsLoading(false)
      }
    }

    // 初始加载
    loadGames()

    // 每 5 秒自动刷新列表
    const pollInterval = setInterval(loadGames, 5000)

    return () => clearInterval(pollInterval)
  }, [])

  // Filter games
  const filteredGames = games.filter(game => {
    if (filterBy === 'live') return game.status === 'PLAYING'
    if (filterBy === 'ended') return game.status === 'FINISHED'
    return true
  })

  // Sort games
  const sortedGames = [...filteredGames].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    }
    if (sortBy === 'roi') {
      return (b.roi || 0) - (a.roi || 0)
    }
    if (sortBy === 'mc') {
      return (b.peakMc || 0) - (a.peakMc || 0)
    }
    return 0
  })

  const liveCount = games.filter(g => g.status === 'PLAYING').length
  const endedCount = games.filter(g => g.status === 'FINISHED').length

  return (
    <div className="pb-20"> {/* Header margin handled by sticky header */}

      {/* Promotional Banner Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12 px-3 sm:px-4 max-w-7xl mx-auto">
        {/* Main Banner Carousel */}
        <BannerCarousel />

        {/* Secondary Banner / Stats - Hidden on mobile */}
        <div className="hidden sm:flex col-span-1 h-64 bg-[#1e293b] rounded-2xl sm:rounded-3xl border border-slate-700/50 p-4 sm:p-6 flex-col justify-between relative overflow-hidden group hover:border-[#ADFF00]/30 transition-colors">
          <div className="absolute top-0 right-0 p-32 bg-[#ADFF00]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

          <div>
            <h3 className="text-base sm:text-lg font-bold text-white mb-1">热门操盘</h3>
            <p className="text-[10px] sm:text-xs text-slate-400">最高 ROI 榜</p>
          </div>

          <div className="space-y-2 sm:space-y-3">
            {(() => {
              const hotGames = [...games]
                .filter(g => g.roi !== null && g.roi !== undefined)
                .sort((a, b) => (b.roi || 0) - (a.roi || 0))
                .slice(0, 3)

              if (hotGames.length === 0) {
                return (
                  <div className="text-center py-4 text-slate-500 text-xs">
                    暂无数据
                  </div>
                )
              }

              return hotGames.map((game, i) => (
                <div
                  key={game.id}
                  onClick={() => window.location.href = game.status === 'PLAYING' ? `/game/${game.id}` : `/result/${game.id}`}
                  className="flex items-center justify-between p-2 rounded-lg bg-black/20 hover:bg-black/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-700 flex items-center justify-center text-[10px] sm:text-xs font-bold text-slate-300">
                      #{i + 1}
                    </div>
                    <div>
                      <div className="text-[10px] sm:text-xs font-bold text-white">${game.ticker}</div>
                      <div className="text-[9px] sm:text-[10px] text-slate-500 truncate max-w-[80px]">{game.tokenName}</div>
                    </div>
                  </div>
                  <div className={`text-[10px] sm:text-xs font-bold ${(game.roi || 0) >= 0 ? 'text-[#ADFF00]' : 'text-rose-500'}`}>
                    {(game.roi || 0) > 0 ? '+' : ''}{(game.roi || 0).toFixed(1)}%
                  </div>
                </div>
              ))
            })()}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8 bg-[#1e293b]/50 p-2 rounded-xl sm:rounded-2xl border border-slate-700/30">
          <div className="flex gap-1 bg-[#0B1120] p-1 rounded-lg sm:rounded-xl w-full sm:w-auto">
            {(['all', 'live', 'ended'] as FilterOption[]).map(option => (
              <button
                key={option}
                onClick={() => setFilterBy(option)}
                className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold transition-all ${filterBy === option
                    ? 'bg-slate-700 text-white shadow-lg'
                    : 'text-slate-500 hover:text-slate-300'
                  }`}
              >
                {option === 'all' ? '全部' : option === 'live' ? '进行中' : '已结束'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-[10px] sm:text-xs text-slate-500 font-bold">排序:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="flex-1 sm:flex-none bg-[#0B1120] text-slate-300 text-[10px] sm:text-xs font-bold py-2 px-3 sm:px-4 rounded-lg sm:rounded-xl border border-slate-700 focus:outline-none focus:border-[#ADFF00] cursor-pointer"
            >
              <option value="newest">最新创建</option>
              <option value="roi">最高回报</option>
              <option value="mc">最高市值</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 min-h-[300px] sm:min-h-[400px]">
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-[4/5] rounded-xl bg-slate-800 animate-pulse border border-slate-700" />
            ))}
          </div>
        ) : sortedGames.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 sm:h-64 border border-dashed border-slate-800 rounded-2xl sm:rounded-3xl">
            <div className="text-3xl sm:text-4xl mb-3 sm:mb-4 opacity-30">🕸️</div>
            <p className="text-slate-500 font-bold text-sm sm:text-base">暂无相关代币</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
            {sortedGames.map((game) => (
              <TokenCard
                key={game.id}
                id={game.id}
                tokenName={game.tokenName}
                ticker={game.ticker}
                narrative={game.narrative}
                initialMcTier={game.initialMcTier}
                status={game.status}
                initialBnb={game.initialBnb}
                peakMc={game.peakMc}
                roi={game.roi}
                createdAt={game.createdAt}
                creatorName={(game as any).creatorName}
              />
            ))}
          </div>
        )}
      </div>

      {/* Features Showcase */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 mt-8 sm:mt-12">
        <div className="border-t border-slate-800 pt-8 sm:pt-16">
          <div className="text-center mb-8 sm:mb-16">
            <h2 className="text-xl sm:text-3xl font-black mb-3 sm:mb-4 text-white font-display tracking-tight">如何成为合格的 DEV 🐀</h2>
            <div className="h-1 w-16 sm:w-20 bg-[#ADFF00] mx-auto rounded-full" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {[
              { icon: '🎯', title: '选择猎物', desc: '设计一个让韭菜无法抗拒的代币名和叙事。' },
              { icon: '🐀', title: '埋伏老鼠仓', desc: '创建多个钱包，提前买入，等待拉升。' },
              { icon: '📈', title: '控制节奏', desc: '适时买卖，制造 FOMO，吸引散户入场。' },
              { icon: '💰', title: '完美退出', desc: '在最高点全部出货，留下一地鸡毛。' },
            ].map((step, i) => (
              <div key={i} className="group p-4 sm:p-8 rounded-lg sm:rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-800 hover:border-slate-700 transition-all duration-300">
                <div className="text-2xl sm:text-4xl mb-3 sm:mb-6 group-hover:scale-110 transition-transform">{step.icon}</div>
                <h3 className="text-sm sm:text-lg font-bold mb-2 sm:mb-3 text-white">{step.title}</h3>
                <p className="text-[10px] sm:text-sm font-medium text-slate-400 leading-relaxed font-sans">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
