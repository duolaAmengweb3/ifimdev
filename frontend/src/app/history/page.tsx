'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuthStore } from '@/stores/authStore'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { formatBnb, formatNumber, formatPercent, formatDuration } from '@/lib/utils'
import * as api from '@/lib/api'
import type { Game } from '@/types'

export default function HistoryPage() {
  const router = useRouter()
  const { isAuthenticated, checkAuth } = useAuthStore()
  const [games, setGames] = useState<Game[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadGames() {
      await checkAuth()

      if (!isAuthenticated) {
        router.push('/auth')
        return
      }

      try {
        const gamesList = await api.getGames()
        setGames(gamesList)
        setIsLoading(false)
      } catch (err: any) {
        setError(err.response?.data?.error || '加载失败')
        setIsLoading(false)
      }
    }

    loadGames()
  }, [isAuthenticated, checkAuth, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-dark-400">加载中...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto py-12 text-center">
        <div className="text-danger mb-4">{error}</div>
        <Button onClick={() => router.push('/')}>返回首页</Button>
      </div>
    )
  }

  // Calculate stats
  const finishedGames = games.filter(g => g.status === 'FINISHED')
  const totalProfit = finishedGames.reduce((sum, g) => sum + (g.profit || 0), 0)
  const avgRoi = finishedGames.length > 0
    ? finishedGames.reduce((sum, g) => sum + (g.roi || 0), 0) / finishedGames.length
    : 0
  const winRate = finishedGames.length > 0
    ? (finishedGames.filter(g => (g.profit || 0) > 0).length / finishedGames.length) * 100
    : 0

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-8 px-3 sm:px-4">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h1 className="text-lg sm:text-2xl font-bold">历史战绩</h1>
        <Link href="/create">
          <Button className="text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2">开始新局</Button>
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-8">
        <Card variant="bordered">
          <CardContent className="text-center py-2 sm:py-4">
            <div className="text-xs sm:text-sm text-dark-400 mb-0.5 sm:mb-1">总场次</div>
            <div className="text-lg sm:text-2xl font-bold">{finishedGames.length}</div>
          </CardContent>
        </Card>
        <Card variant="bordered">
          <CardContent className="text-center py-2 sm:py-4">
            <div className="text-xs sm:text-sm text-dark-400 mb-0.5 sm:mb-1">总盈亏</div>
            <div className={`text-base sm:text-2xl font-bold ${totalProfit >= 0 ? 'text-success' : 'text-danger'}`}>
              {totalProfit >= 0 ? '+' : ''}{totalProfit.toFixed(2)} <span className="text-xs sm:text-base">BNB</span>
            </div>
          </CardContent>
        </Card>
        <Card variant="bordered">
          <CardContent className="text-center py-2 sm:py-4">
            <div className="text-xs sm:text-sm text-dark-400 mb-0.5 sm:mb-1">平均 ROI</div>
            <div className={`text-lg sm:text-2xl font-bold ${avgRoi >= 0 ? 'text-success' : 'text-danger'}`}>
              {formatPercent(avgRoi)}
            </div>
          </CardContent>
        </Card>
        <Card variant="bordered">
          <CardContent className="text-center py-2 sm:py-4">
            <div className="text-xs sm:text-sm text-dark-400 mb-0.5 sm:mb-1">胜率</div>
            <div className="text-lg sm:text-2xl font-bold text-primary-500">
              {winRate.toFixed(0)}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Game List */}
      {games.length === 0 ? (
        <Card variant="bordered">
          <CardContent className="text-center py-8 sm:py-12">
            <div className="text-dark-400 mb-4 text-sm sm:text-base">暂无游戏记录</div>
            <Link href="/create">
              <Button className="text-xs sm:text-sm">开始第一局</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2 sm:space-y-3">
          {games.map((game) => (
            <Link key={game.id} href={game.status === 'PLAYING' ? `/game/${game.id}` : `/result/${game.id}`}>
              <Card variant="bordered" className="hover:border-dark-500 transition-colors cursor-pointer">
                <CardContent className="py-3 sm:py-4">
                  {/* Mobile Layout */}
                  <div className="sm:hidden">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="font-bold text-primary-500 text-sm">${game.ticker}</div>
                        {game.status === 'PLAYING' && (
                          <span className="px-1.5 py-0.5 bg-warning/20 text-warning text-[10px] rounded">
                            进行中
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-dark-400">
                        {new Date(game.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="text-xs text-dark-400 mb-2 truncate">{game.tokenName}</div>
                    {game.status === 'FINISHED' && (
                      <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                        <div className="flex items-center gap-3">
                          <div>
                            <div className="text-[10px] text-dark-400">盈亏</div>
                            <div className={`font-mono text-xs ${(game.profit || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                              {(game.profit || 0) >= 0 ? '+' : ''}{(game.profit || 0).toFixed(2)}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-dark-400">ROI</div>
                            <div className={`font-mono text-xs ${(game.roi || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                              {formatPercent(game.roi || 0)}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-dark-400">称号</div>
                          <div className="text-xs font-medium truncate max-w-[80px]">{game.title || '-'}</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden sm:flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="font-bold text-primary-500">${game.ticker}</div>
                        <div className="text-sm text-dark-400">{game.tokenName}</div>
                      </div>
                      {game.status === 'PLAYING' && (
                        <span className="px-2 py-1 bg-warning/20 text-warning text-xs rounded">
                          进行中
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-6 text-sm">
                      {game.status === 'FINISHED' && (
                        <>
                          <div className="text-right">
                            <div className="text-dark-400">盈亏</div>
                            <div className={`font-mono ${(game.profit || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                              {(game.profit || 0) >= 0 ? '+' : ''}{(game.profit || 0).toFixed(4)} BNB
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-dark-400">ROI</div>
                            <div className={`font-mono ${(game.roi || 0) >= 0 ? 'text-success' : 'text-danger'}`}>
                              {formatPercent(game.roi || 0)}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-dark-400">称号</div>
                            <div className="font-medium">{game.title || '-'}</div>
                          </div>
                        </>
                      )}
                      <div className="text-right">
                        <div className="text-dark-400">时间</div>
                        <div className="text-dark-300">
                          {new Date(game.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
