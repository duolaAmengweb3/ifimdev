'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useGameStore } from '@/stores/gameStore'
import { useAuthStore } from '@/stores/authStore'
import { KlineChart } from '@/components/game/KlineChart'
import { EventFeed } from '@/components/game/EventFeed'
import { ActionPanel } from '@/components/game/ActionPanel'
import { AssetPanel } from '@/components/game/AssetPanel'
import { WalletDetails } from '@/components/game/WalletDetails'
import { Oracle } from '@/components/game/Oracle'
import { StatusBar } from '@/components/game/StatusBar'
import { Playbook } from '@/components/game/Playbook'
import { Button } from '@/components/ui/Button'
import { loadEventPool, checkForEvent } from '@/lib/gameEngine'
import * as api from '@/lib/api'
import { LineChart, Zap, Activity, ShieldAlert, Cpu, Wallet, Eye } from 'lucide-react'

export default function GamePage() {
  const router = useRouter()
  const params = useParams()
  const gameId = params.id as string

  const { user, checkAuth } = useAuthStore()
  const gameStore = useGameStore()
  const {
    config,
    gameId: currentGameId,
    initGame,
    tick,
    addEvent,
    heat,
    suspicion,
    price,
    mc,
    holders,
    devWallet,
    ratWallets,
    elapsedTime,
    priceHistory,
    eventLog,
    actionLog,
    isFinished,
    isPaused,
    pause,
    resume,
    getSettlement,
    peakMc,
    peakHolders,
    peakHeat,
    peakSuspicion,
  } = gameStore

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isOwner, setIsOwner] = useState(false)
  const [gameInfo, setGameInfo] = useState<api.GameLiveState | null>(null)

  const tickRef = useRef<NodeJS.Timeout | null>(null)
  const eventCheckRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const syncRef = useRef<NodeJS.Timeout | null>(null)
  const viewerPollRef = useRef<NodeJS.Timeout | null>(null)

  // 使用 ref 存储最新值
  const heatRef = useRef(heat)
  const suspicionRef = useRef(suspicion)
  const stateRef = useRef(gameStore)

  useEffect(() => {
    heatRef.current = heat
    suspicionRef.current = suspicion
    stateRef.current = gameStore
  }, [heat, suspicion, gameStore])

  // 加载游戏数据
  useEffect(() => {
    async function loadGame() {
      try {
        // 先获取游戏实时状态（公开接口）
        const liveState = await api.getGameLiveState(gameId)
        setGameInfo(liveState)

        if (liveState.status !== 'PLAYING') {
          router.push(`/result/${gameId}`)
          return
        }

        // 检查用户是否是 owner
        const authenticated = await checkAuth()
        // 使用 getState() 获取最新的 user，避免闭包导致的旧值问题
        const { user: currentUser } = useAuthStore.getState()
        const ownerMode = authenticated && currentUser?.id === liveState.userId

        setIsOwner(ownerMode)

        if (ownerMode) {
          // Owner 模式：初始化游戏引擎
          await loadEventPool()

          // 如果本地已有相同游戏的状态，使用本地状态
          if (currentGameId === gameId && config) {
            setIsLoading(false)
            return
          }

          // 如果后端有保存的实时状态，恢复它
          if (liveState.price !== null && liveState.devWallet) {
            // 从后端恢复状态
            gameStore.initGame(
              {
                tokenName: liveState.tokenName,
                ticker: liveState.ticker,
                narrative: liveState.narrative,
                initialMcTier: liveState.initialMcTier,
                devBuyAmount: liveState.devBuyAmount,
                ratWallets: liveState.ratWallets,
                initialBnb: liveState.initialBnb,
              },
              gameId
            )
            // 恢复实时状态 - 需要手动设置
            // 注意：这里简化处理，实际可能需要更复杂的恢复逻辑
          } else {
            // 新游戏，初始化
            initGame(
              {
                tokenName: liveState.tokenName,
                ticker: liveState.ticker,
                narrative: liveState.narrative,
                initialMcTier: liveState.initialMcTier,
                devBuyAmount: liveState.devBuyAmount,
                ratWallets: liveState.ratWallets,
                initialBnb: liveState.initialBnb,
              },
              gameId
            )
          }
        }

        setIsLoading(false)
      } catch (err: any) {
        setError(err.response?.data?.error || '加载游戏失败')
        setIsLoading(false)
      }
    }

    loadGame()

    return () => {
      if (tickRef.current) clearInterval(tickRef.current)
      if (eventCheckRef.current) clearTimeout(eventCheckRef.current)
      if (syncRef.current) clearInterval(syncRef.current)
      if (viewerPollRef.current) clearInterval(viewerPollRef.current)
    }
  }, [gameId])

  // Owner 模式：游戏循环
  useEffect(() => {
    if (isLoading || isFinished || !isOwner) return

    tickRef.current = setInterval(() => {
      if (!isPaused && !isFinished) {
        tick()
      }
    }, 1000)

    return () => {
      if (tickRef.current) clearInterval(tickRef.current)
    }
  }, [isLoading, isFinished, isPaused, tick, isOwner])

  // Owner 模式：事件循环
  useEffect(() => {
    if (isLoading || isFinished || !isOwner) return

    let isActive = true

    const scheduleNextEvent = () => {
      if (!isActive) return
      const delay = 3000 + Math.random() * 2000
      eventCheckRef.current = setTimeout(() => {
        if (!isActive) return
        const event = checkForEvent(heatRef.current, suspicionRef.current)
        if (event) {
          addEvent(event)
        }
        scheduleNextEvent()
      }, delay)
    }

    const initialDelay = setTimeout(() => {
      if (!isActive) return
      const event = checkForEvent(heatRef.current, suspicionRef.current)
      if (event) {
        addEvent(event)
      }
      scheduleNextEvent()
    }, 1000)

    return () => {
      isActive = false
      clearTimeout(initialDelay)
      if (eventCheckRef.current) clearTimeout(eventCheckRef.current)
    }
  }, [isLoading, isFinished, addEvent, isOwner])

  // Owner 模式：定期同步状态到后端（每 3 秒）
  useEffect(() => {
    if (isLoading || isFinished || !isOwner) return

    syncRef.current = setInterval(async () => {
      if (isPaused || isFinished) return

      const state = stateRef.current
      try {
        await api.syncGameState(gameId, {
          price: state.price,
          mc: state.mc,
          holders: state.holders,
          heat: state.heat,
          suspicion: state.suspicion,
          devWallet: state.devWallet,
          ratWallets: state.ratWallets,
          elapsedTime: state.elapsedTime,
          priceHistory: state.priceHistory,
          eventLog: state.eventLog,
          actionLog: state.actionLog,
          peakMc: state.peakMc,
          peakHolders: state.peakHolders,
          peakHeat: state.peakHeat,
          peakSuspicion: state.peakSuspicion,
        })
      } catch (err) {
        console.error('Failed to sync game state:', err)
      }
    }, 3000)

    return () => {
      if (syncRef.current) clearInterval(syncRef.current)
    }
  }, [isLoading, isFinished, isPaused, isOwner, gameId])

  // Viewer 模式：定期从后端拉取状态（每 2 秒）
  useEffect(() => {
    if (isLoading || isOwner) return

    const pollState = async () => {
      try {
        const liveState = await api.getGameLiveState(gameId)
        setGameInfo(liveState)

        if (liveState.status !== 'PLAYING') {
          router.push(`/result/${gameId}`)
        }
      } catch (err) {
        console.error('Failed to poll game state:', err)
      }
    }

    // 立即拉取一次
    pollState()

    viewerPollRef.current = setInterval(pollState, 2000)

    return () => {
      if (viewerPollRef.current) clearInterval(viewerPollRef.current)
    }
  }, [isLoading, isOwner, gameId, router])

  // Owner 模式：游戏结束时保存并跳转
  // 添加 currentGameId === gameId 检查，防止旧游戏的 isFinished 状态影响新游戏
  useEffect(() => {
    if (isFinished && gameId && isOwner && currentGameId === gameId) {
      const saveAndNavigate = async () => {
        try {
          const settlement = getSettlement()
          await api.updateGame(gameId, {
            status: 'FINISHED',
            finalBnb: settlement.finalBnb,
            profit: settlement.profit,
            roi: settlement.roi,
            peakMc: settlement.peakMc,
            finalMc: settlement.finalMc,
            peakHolders: settlement.peakHolders,
            finalHolders: settlement.finalHolders,
            peakHeat: settlement.peakHeat,
            peakSuspicion: settlement.peakSuspicion,
            title: settlement.title,
            duration: settlement.duration,
            endedAt: new Date().toISOString(),
          })
          router.push(`/result/${gameId}`)
        } catch (err) {
          console.error('Failed to save game:', err)
          router.push(`/result/${gameId}`)
        }
      }
      saveAndNavigate()
    }
  }, [isFinished, gameId, getSettlement, router, isOwner, currentGameId])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-500/20 border-t-primary-500 rounded-full animate-spin" />
          <div className="text-slate-500 font-bold uppercase tracking-widest text-xs">正在初始化终端...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto py-12 text-center">
        <div className="p-8 bg-rose-500/10 border border-rose-500/20 rounded-3xl">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <div className="text-rose-500 font-bold mb-4">{error}</div>
          <Button onClick={() => router.push('/')} variant="secondary" className="w-full">返回首页</Button>
        </div>
      </div>
    )
  }

  // 根据模式选择数据源
  const displayData = isOwner
    ? { price, mc, holders, heat, suspicion, priceHistory, eventLog, elapsedTime }
    : {
        price: gameInfo?.price ?? 0,
        mc: gameInfo?.mc ?? 0,
        holders: gameInfo?.holders ?? 0,
        heat: gameInfo?.heat ?? 50,
        suspicion: gameInfo?.suspicion ?? 0,
        priceHistory: gameInfo?.priceHistory ?? [],
        eventLog: gameInfo?.eventLog ?? [],
        elapsedTime: gameInfo?.elapsedTime ?? 0,
      }

  return (
    <div className="max-w-[1600px] mx-auto px-3 sm:px-4 pb-12 space-y-4 sm:space-y-6">
      {/* 观众模式提示 */}
      {!isOwner && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl sm:rounded-2xl px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-2 sm:gap-3">
          <Eye className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 flex-shrink-0" />
          <div className="text-sm sm:text-base">
            <span className="text-amber-500 font-bold">观众模式</span>
            <span className="text-slate-400 ml-1 sm:ml-2">
              围观 <span className="text-white font-semibold">{gameInfo?.creatorName}</span> 的操盘
            </span>
          </div>
        </div>
      )}

      {/* 状态栏 - 使用 displayData */}
      {isOwner ? (
        <StatusBar />
      ) : (
        <div className="bg-[#1e293b]/50 backdrop-blur-sm border border-slate-700/50 rounded-xl sm:rounded-2xl p-3 sm:p-4">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-4 text-center">
            <div>
              <div className="text-[10px] sm:text-xs text-slate-400 uppercase">价格</div>
              <div className="text-white font-bold text-xs sm:text-base truncate">{displayData.price?.toExponential(2) ?? '-'}</div>
            </div>
            <div>
              <div className="text-[10px] sm:text-xs text-slate-400 uppercase">市值</div>
              <div className="text-white font-bold text-xs sm:text-base">${((displayData.mc ?? 0) / 1000).toFixed(1)}K</div>
            </div>
            <div>
              <div className="text-[10px] sm:text-xs text-slate-400 uppercase">持有人</div>
              <div className="text-white font-bold text-xs sm:text-base">{displayData.holders ?? 0}</div>
            </div>
            <div>
              <div className="text-[10px] sm:text-xs text-slate-400 uppercase">热度</div>
              <div className="text-emerald-500 font-bold text-xs sm:text-base">{(displayData.heat ?? 0).toFixed(0)}</div>
            </div>
            <div>
              <div className="text-[10px] sm:text-xs text-slate-400 uppercase">怀疑值</div>
              <div className="text-rose-500 font-bold text-xs sm:text-base">{(displayData.suspicion ?? 0).toFixed(0)}</div>
            </div>
            <div>
              <div className="text-[10px] sm:text-xs text-slate-400 uppercase">时间</div>
              <div className="text-white font-bold text-xs sm:text-base">{Math.floor((displayData.elapsedTime ?? 0) / 60)}:{String((displayData.elapsedTime ?? 0) % 60).padStart(2, '0')}</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* 左侧栏 - 市场与分析 */}
        <div className="lg:col-span-8 space-y-4 sm:space-y-6">
          {/* K线图与实时情报 */}
          <div className="bg-[#1e293b]/50 backdrop-blur-sm border border-slate-700/50 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl">
            <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-700/50 flex items-center justify-between bg-slate-800/20">
              <div className="flex items-center gap-2">
                <LineChart size={16} className="text-primary-500 sm:w-[18px] sm:h-[18px]" />
                <h2 className="font-black text-[10px] sm:text-xs uppercase tracking-widest text-white">
                  <span className="hidden sm:inline">实时行情分析 - </span>${gameInfo?.ticker || config?.ticker}
                </h2>
              </div>
              {isOwner && (
                <div className="flex gap-2">
                  {isPaused ? (
                    <button
                      onClick={resume}
                      className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-emerald-500 text-dark-950 text-[10px] font-black uppercase tracking-wider hover:bg-emerald-400 transition-colors"
                    >
                      <span className="hidden sm:inline">恢复</span>模拟
                    </button>
                  ) : (
                    <button
                      onClick={pause}
                      className="flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-slate-700 text-white text-[10px] font-black uppercase tracking-wider hover:bg-slate-600 transition-colors border border-slate-600"
                    >
                      暂停<span className="hidden sm:inline">模拟</span>
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-col">
              <div className="h-[300px] sm:h-[400px] lg:h-[500px] w-full bg-[#0B1120]/50 border-b border-slate-800/50">
                <KlineChart data={displayData.priceHistory} />
              </div>
              <div className="p-4 bg-slate-900/10">
                <div className="flex items-center gap-2 px-2 mb-3">
                  <Activity size={14} className="text-primary-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                    实时市场情报 (Intelligence Feed)
                  </span>
                </div>
                <EventFeed events={displayData.eventLog} />
              </div>
            </div>
          </div>

          {/* AI 操盘先知 - 只在 owner 模式显示 */}
          {isOwner && <Oracle />}

          {/* 账号钱包明细 - 只在 owner 模式显示 */}
          {isOwner && (
            <div className="bg-[#1e293b]/50 backdrop-blur-sm border border-slate-700/50 rounded-3xl overflow-hidden shadow-2xl">
              <div className="px-6 py-4 border-b border-slate-700/50 flex items-center gap-2 bg-slate-800/20">
                <Wallet size={18} className="text-primary-500" />
                <h2 className="font-black text-xs uppercase tracking-widest text-white">账户钱包明细 (Wallets Analysis)</h2>
              </div>
              <div className="p-6">
                <WalletDetails />
              </div>
            </div>
          )}
        </div>

        {/* 右侧栏 - 资产与操控 */}
        <div className="lg:col-span-4 space-y-6">
          {isOwner ? (
            // Owner 模式：显示完整控制面板
            <div className="bg-[#1e293b]/50 backdrop-blur-sm border border-slate-700/50 rounded-3xl overflow-hidden shadow-2xl sticky top-6 max-h-[calc(100vh-100px)] flex flex-col">
              <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-700/50 flex items-center gap-2 bg-slate-800/20 flex-shrink-0">
                <Cpu size={18} className="text-primary-500" />
                <h2 className="font-black text-[10px] sm:text-xs uppercase tracking-widest text-white">作战指挥中心</h2>
              </div>
              <div className="p-4 sm:p-6 space-y-6 overflow-y-auto flex-1 scrollbar-thin">
                <section className="space-y-3">
                  <div className="flex items-center gap-2 px-1">
                    <ShieldAlert size={14} className="text-primary-500" />
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">资产概览</h3>
                  </div>
                  <AssetPanel />
                </section>
                <div className="h-px bg-slate-700/30" />
                <section className="space-y-3">
                  <div className="flex items-center gap-2 px-1">
                    <Zap size={14} className="text-primary-500" />
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">交易执行</h3>
                  </div>
                  <ActionPanel />
                </section>
                <div className="h-px bg-slate-700/30" />
                <section>
                  <Playbook />
                </section>
              </div>
            </div>
          ) : (
            // Viewer 模式：显示只读信息
            <div className="bg-[#1e293b]/50 backdrop-blur-sm border border-slate-700/50 rounded-3xl overflow-hidden shadow-2xl sticky top-6">
              <div className="px-6 py-4 border-b border-slate-700/50 flex items-center gap-2 bg-slate-800/20">
                <Eye size={18} className="text-amber-500" />
                <h2 className="font-black text-xs uppercase tracking-widest text-white">围观信息</h2>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <div className="text-xs text-slate-400 mb-2">代币信息</div>
                  <div className="text-2xl font-black text-white">{gameInfo?.tokenName}</div>
                  <div className="text-primary-500 font-bold">${gameInfo?.ticker}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-2">操盘手</div>
                  <div className="text-white font-semibold">{gameInfo?.creatorName}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-2">初始资金</div>
                  <div className="text-white font-bold">{gameInfo?.initialBnb} BNB</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-2">峰值市值</div>
                  <div className="text-emerald-500 font-bold">${((gameInfo?.peakMc ?? 0) / 1000).toFixed(1)}K</div>
                </div>
                <div className="pt-4 border-t border-slate-700/30">
                  <div className="text-xs text-slate-500 text-center">
                    实时数据每 2 秒更新
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
