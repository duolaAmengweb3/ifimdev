'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@/stores/authStore'
import { useGameStore } from '@/stores/gameStore'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatBnb, formatNumber, formatPercent, formatDuration } from '@/lib/utils'
import { calculateTitle } from '@/lib/gameEngine'
import * as api from '@/lib/api'
import type { Game } from '@/types'
import { Trophy, TrendingUp, TrendingDown, Clock, Users, Flame, ShieldAlert, BarChart3, RotateCcw, List } from 'lucide-react'

export default function ResultPage() {
  const router = useRouter()
  const params = useParams()
  const gameId = params.id as string

  const { isAuthenticated, checkAuth } = useAuthStore()
  const { reset } = useGameStore()
  const [game, setGame] = useState<Game | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadGame() {
      await checkAuth()

      if (!isAuthenticated) {
        router.push('/auth')
        return
      }

      try {
        const gameData = await api.getGame(gameId)
        setGame(gameData)
        setIsLoading(false)
      } catch (err: any) {
        setError(err.response?.data?.error || '加载失败')
        setIsLoading(false)
      }
    }

    loadGame()
  }, [gameId, isAuthenticated, checkAuth, router])

  const handleNewGame = () => {
    reset()
    router.push('/create')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
          <div className="text-slate-500 font-bold uppercase tracking-widest text-xs">Loading Summary...</div>
        </div>
      </div>
    )
  }

  if (error || !game) {
    return (
      <div className="max-w-md mx-auto py-12 text-center">
        <div className="p-8 bg-rose-500/10 border border-rose-500/20 rounded-3xl">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <div className="text-rose-500 font-bold mb-4">{error || '游戏未找到'}</div>
          <Button onClick={() => router.push('/')} variant="secondary" className="w-full">返回首页</Button>
        </div>
      </div>
    )
  }

  const roi = game.roi || 0
  const titleInfo = calculateTitle(roi)
  const isProfit = (game.profit || 0) >= 0

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-12 px-3 sm:px-4">
      {/* Title Card */}
      <div className="relative mb-6 sm:mb-12 p-5 sm:p-10 rounded-2xl sm:rounded-[40px] border border-slate-700/50 bg-[#1e293b]/50 backdrop-blur-xl overflow-hidden text-center shadow-2xl">
        <div className={`absolute inset-0 opacity-10 bg-gradient-to-b ${isProfit ? 'from-emerald-500' : 'from-rose-500'} to-transparent`} />

        <div className="relative space-y-3 sm:space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl bg-slate-800 border border-slate-700 shadow-inner text-3xl sm:text-5xl mb-2 sm:mb-4">
            {roi >= 100 ? '👑' : roi >= 50 ? '🔥' : roi >= 0 ? '💰' : roi >= -50 ? '📉' : '💀'}
          </div>

          <div className="space-y-1">
            <h1 className={`text-2xl sm:text-4xl md:text-5xl font-black tracking-tight ${isProfit ? 'text-primary-500' : 'text-rose-500'}`}>
              {game.title || titleInfo.title}
            </h1>
            <p className="text-sm sm:text-xl text-slate-400 font-medium">{titleInfo.description}</p>
          </div>

          <div className="pt-4 sm:pt-6 flex flex-col items-center">
            <div className="text-[8px] sm:text-[10px] font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] text-slate-500 mb-1 sm:mb-2">Token Summary</div>
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="text-lg sm:text-2xl font-black text-white">${game.ticker}</span>
              <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-slate-700" />
              <span className="text-sm sm:text-lg text-slate-400 font-medium truncate max-w-[120px] sm:max-w-none">{game.tokenName}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-12">
        {[
          { label: 'Initial', value: formatBnb(game.initialBnb), icon: RotateCcw, color: 'text-slate-400' },
          { label: 'Final', value: formatBnb(game.finalBnb || 0), icon: Trophy, color: 'text-amber-400' },
          { label: 'Profit/Loss', value: `${isProfit ? '+' : ''}${formatBnb(game.profit || 0)}`, icon: isProfit ? TrendingUp : TrendingDown, color: isProfit ? 'text-emerald-400' : 'text-rose-400' },
          { label: 'ROI', value: formatPercent(roi), icon: BarChart3, color: isProfit ? 'text-primary-500' : 'text-rose-400' },
        ].map((stat, i) => (
          <div key={i} className="p-3 sm:p-6 rounded-xl sm:rounded-3xl bg-slate-900 border border-slate-800 shadow-xl group hover:border-slate-700 transition-all">
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3 text-slate-500 group-hover:text-slate-400 transition-colors">
              <stat.icon size={12} className="sm:hidden" />
              <stat.icon size={14} className="hidden sm:block" />
              <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-wider sm:tracking-widest">{stat.label}</span>
            </div>
            <div className={`text-base sm:text-2xl font-black font-mono tracking-tight ${stat.color}`}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Stats Card */}
      <div className="bg-[#0B1120] rounded-2xl sm:rounded-[32px] border border-slate-800 overflow-hidden shadow-2xl mb-6 sm:mb-12">
        <div className="px-4 sm:px-8 py-3 sm:py-5 border-b border-slate-800 bg-slate-950/50 flex items-center gap-2">
          <BarChart3 size={14} className="sm:hidden text-primary-500" />
          <BarChart3 size={18} className="hidden sm:block text-primary-500" />
          <h2 className="font-black text-[10px] sm:text-xs uppercase tracking-widest text-slate-400">Advanced Analytics</h2>
        </div>

        <div className="p-4 sm:p-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 sm:gap-x-12 gap-y-3 sm:gap-y-6">
          {[
            { label: 'Peak Market Cap', value: `$${formatNumber(game.peakMc || 0)}`, icon: TrendingUp },
            { label: 'Final Market Cap', value: `$${formatNumber(game.finalMc || 0)}`, icon: BarChart3 },
            { label: 'Peak Holders', value: game.peakHolders || 0, icon: Users },
            { label: 'Final Holders', value: game.finalHolders || 0, icon: Users },
            { label: 'Peak Heat', value: `${game.peakHeat || 0}%`, icon: Flame },
            { label: 'Peak Risk', value: `${game.peakSuspicion || 0}%`, icon: ShieldAlert },
            { label: 'Simulation Time', value: formatDuration(game.duration || 0), icon: Clock },
          ].map((stat, i) => (
            <div key={i} className="flex items-center justify-between group">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="p-1.5 sm:p-2 rounded-md sm:rounded-lg bg-slate-900 border border-slate-800 text-slate-500 group-hover:text-primary-500 transition-colors">
                  <stat.icon size={12} className="sm:hidden" />
                  <stat.icon size={14} className="hidden sm:block" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-500">{stat.label}</span>
              </div>
              <span className="font-mono text-xs sm:text-sm text-slate-200 font-bold">{stat.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <button
          onClick={() => router.push('/history')}
          className="flex-1 h-12 sm:h-16 rounded-xl sm:rounded-2xl bg-slate-800 border border-slate-700 text-white font-black uppercase tracking-wider sm:tracking-widest text-xs sm:text-sm hover:bg-slate-700 transition-all flex items-center justify-center gap-2"
        >
          <List size={16} className="sm:hidden" />
          <List size={18} className="hidden sm:block" />
          Order History
        </button>
        <button
          onClick={handleNewGame}
          className="flex-[2] h-12 sm:h-16 rounded-xl sm:rounded-2xl bg-primary-500 text-dark-950 font-black uppercase tracking-wider sm:tracking-widest text-xs sm:text-sm hover:bg-primary-400 shadow-xl shadow-primary-500/20 transition-all flex items-center justify-center gap-2"
        >
          <RotateCcw size={16} className="sm:hidden" />
          <RotateCcw size={18} className="hidden sm:block" />
          Initialize New Token
        </button>
      </div>
    </div>
  )
}
