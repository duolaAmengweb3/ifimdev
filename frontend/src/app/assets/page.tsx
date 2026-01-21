'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@/stores/authStore'
import * as api from '@/lib/api'
import { formatNumber, formatPercent } from '@/lib/utils'
import type { Game } from '@/types'

export default function AssetsPage() {
  const router = useRouter()
  const { isAuthenticated, checkAuth, user, isLoading: authLoading } = useAuthStore()
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/auth?redirect=/assets')
      return
    }

    if (isAuthenticated) {
      loadUserGames()
    }
  }, [isAuthenticated, authLoading, router])

  async function loadUserGames() {
    try {
      const data = await api.getGames()
      setGames(data)
    } catch (error) {
      console.error('Failed to load games:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Calculate statistics
  const finishedGames = games.filter(g => g.status === 'FINISHED')
  const activeGames = games.filter(g => g.status === 'PLAYING')
  const totalProfit = finishedGames.reduce((sum, g) => sum + (g.profit || 0), 0)
  const avgRoi = finishedGames.length > 0
    ? finishedGames.reduce((sum, g) => sum + (g.roi || 0), 0) / finishedGames.length
    : 0
  const winRate = finishedGames.length > 0
    ? (finishedGames.filter(g => (g.profit || 0) > 0).length / finishedGames.length) * 100
    : 0
  const bestGame = finishedGames.reduce((best, g) =>
    (g.profit || 0) > (best?.profit || 0) ? g : best, finishedGames[0])

  if (authLoading || (!isAuthenticated && !authLoading)) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-[#ADFF00] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black mb-2 text-white font-display">我的资产</h1>
        <p className="text-slate-400">
          欢迎回来, <span className="text-[#ADFF00]">{user?.nickname || user?.email?.split('@')[0]}</span>
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#1e293b] rounded-xl p-5 border border-slate-700">
          <div className="text-xs text-slate-500 font-bold mb-2">总盈亏</div>
          <div className={`text-2xl font-mono font-bold ${totalProfit >= 0 ? 'text-[#ADFF00]' : 'text-orange-500'}`}>
            {totalProfit >= 0 ? '+' : ''}{totalProfit.toFixed(2)} BNB
          </div>
        </div>
        <div className="bg-[#1e293b] rounded-xl p-5 border border-slate-700">
          <div className="text-xs text-slate-500 font-bold mb-2">平均 ROI</div>
          <div className={`text-2xl font-mono font-bold ${avgRoi >= 0 ? 'text-[#ADFF00]' : 'text-orange-500'}`}>
            {formatPercent(avgRoi)}
          </div>
        </div>
        <div className="bg-[#1e293b] rounded-xl p-5 border border-slate-700">
          <div className="text-xs text-slate-500 font-bold mb-2">胜率</div>
          <div className="text-2xl font-mono font-bold text-white">
            {winRate.toFixed(1)}%
          </div>
        </div>
        <div className="bg-[#1e293b] rounded-xl p-5 border border-slate-700">
          <div className="text-xs text-slate-500 font-bold mb-2">总局数</div>
          <div className="text-2xl font-mono font-bold text-white">
            {games.length}
          </div>
        </div>
      </div>

      {/* Best Performance */}
      {bestGame && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-white mb-4">最佳战绩</h2>
          <Link href={`/result/${bestGame.id}`}>
            <div className="bg-gradient-to-r from-[#ADFF00]/10 to-transparent rounded-xl p-5 border border-[#ADFF00]/30 hover:border-[#ADFF00]/50 transition-all cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">🏆</span>
                    <span className="font-bold text-white text-lg">${bestGame.ticker}</span>
                    <span className="text-sm text-slate-400">{bestGame.tokenName}</span>
                  </div>
                  <div className="text-xs text-slate-500">
                    最高市值 ${formatNumber(bestGame.peakMc || 0)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[#ADFF00] text-2xl font-mono font-bold">
                    +{(bestGame.profit || 0).toFixed(2)} BNB
                  </div>
                  <div className="text-xs text-slate-500">
                    ROI {formatPercent(bestGame.roi || 0)}
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Active Games */}
      {activeGames.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-white mb-4">进行中的游戏</h2>
          <div className="space-y-3">
            {activeGames.map(game => (
              <Link key={game.id} href={`/game/${game.id}`}>
                <div className="bg-[#1e293b] rounded-xl p-4 border border-slate-700 hover:border-[#ADFF00]/50 transition-all cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#ADFF00]/20 rounded-lg flex items-center justify-center">
                        <span className="text-[#ADFF00] font-bold text-xs">LIVE</span>
                      </div>
                      <div>
                        <span className="font-bold text-white">${game.ticker}</span>
                        <div className="text-xs text-slate-500">{game.tokenName}</div>
                      </div>
                    </div>
                    <button className="px-4 py-2 bg-[#ADFF00] text-slate-950 rounded-lg text-xs font-bold hover:bg-[#bef264] transition-all">
                      继续操盘
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Game History */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4">历史战绩</h2>
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-slate-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : finishedGames.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-slate-700 rounded-2xl">
            <div className="text-4xl mb-4 opacity-30">📊</div>
            <p className="text-slate-500 font-bold mb-2">暂无历史战绩</p>
            <p className="text-slate-600 text-sm mb-6">开始你的第一局操盘吧</p>
            <Link href="/create">
              <button className="px-6 py-3 bg-[#ADFF00] text-slate-950 rounded-xl text-sm font-bold hover:bg-[#bef264] transition-all">
                创建代币
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {finishedGames.map(game => (
              <Link key={game.id} href={`/result/${game.id}`}>
                <div className="bg-slate-900/50 rounded-xl p-4 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        (game.profit || 0) >= 0 ? 'bg-[#ADFF00]/20' : 'bg-orange-500/20'
                      }`}>
                        <span className={`font-bold text-xs ${
                          (game.profit || 0) >= 0 ? 'text-[#ADFF00]' : 'text-orange-500'
                        }`}>
                          {(game.profit || 0) >= 0 ? 'WIN' : 'LOSS'}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-white">${game.ticker}</span>
                        <div className="text-xs text-slate-500">{game.tokenName}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-mono font-bold ${
                        (game.profit || 0) >= 0 ? 'text-[#ADFF00]' : 'text-orange-500'
                      }`}>
                        {(game.profit || 0) >= 0 ? '+' : ''}{(game.profit || 0).toFixed(2)} BNB
                      </div>
                      <div className="text-xs text-slate-500">
                        ROI {formatPercent(game.roi || 0)}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
