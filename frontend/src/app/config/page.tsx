'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card, CardContent, CardHeader } from '@/components/ui/Card'
import { useAuthStore } from '@/stores/authStore'
import * as api from '@/lib/api'
import type { RatWalletConfig } from '@/types'

function ConfigPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated } = useAuthStore()

  const [devBuyAmount, setDevBuyAmount] = useState(0.5)
  const [ratWallets, setRatWallets] = useState<RatWalletConfig[]>([
    { balance: 1, buyAmount: 0.3 },
    { balance: 0.5, buyAmount: 0.2 },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const tokenName = searchParams.get('tokenName') || ''
  const ticker = searchParams.get('ticker') || ''
  const narrative = searchParams.get('narrative')?.split(',') || []
  const initialMcTier = searchParams.get('initialMcTier') || 'micro'

  useEffect(() => {
    if (!tokenName || !ticker) {
      router.push('/create')
    }
  }, [tokenName, ticker, router])

  const addRatWallet = () => {
    if (ratWallets.length < 5) {
      setRatWallets([...ratWallets, { balance: 0.5, buyAmount: 0.1 }])
    }
  }

  const removeRatWallet = (index: number) => {
    setRatWallets(ratWallets.filter((_, i) => i !== index))
  }

  const updateRatWallet = (index: number, field: keyof RatWalletConfig, value: number) => {
    const updated = [...ratWallets]
    updated[index][field] = value
    setRatWallets(updated)
  }

  const totalInitialBnb = devBuyAmount + ratWallets.reduce((sum, w) => sum + w.balance, 0)

  const handleStart = async () => {
    if (!isAuthenticated) {
      router.push('/auth')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const game = await api.createGame({
        tokenName,
        ticker,
        narrative,
        initialMcTier,
        devBuyAmount,
        ratWallets,
        initialBnb: totalInitialBnb,
      })

      router.push(`/game/${game.id}`)
    } catch (err: any) {
      setError(err.response?.data?.error || '创建游戏失败')
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-6 sm:py-8 px-3 sm:px-4">
      <h1 className="text-lg sm:text-2xl font-bold mb-1 sm:mb-2">开盘配置</h1>
      <p className="text-dark-400 mb-4 sm:mb-6 text-sm sm:text-base">
        配置 <span className="text-primary-500">${ticker}</span> 的开盘参数
      </p>

      {error && (
        <div className="mb-4 sm:mb-6 p-2 sm:p-3 bg-danger/10 border border-danger/20 rounded-lg text-danger text-xs sm:text-sm">
          {error}
        </div>
      )}

      <div className="space-y-4 sm:space-y-6">
        <Card variant="bordered">
          <CardHeader>
            <h2 className="font-semibold text-sm sm:text-base">Dev 钱包</h2>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="flex-1">
                <Input
                  label="开盘买入量 (BNB)"
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={devBuyAmount}
                  onChange={(e) => setDevBuyAmount(parseFloat(e.target.value) || 0)}
                  className="text-sm sm:text-base"
                />
              </div>
              <div className="text-xs sm:text-sm text-dark-400 sm:pt-6">
                作为 Dev，你将在开盘时买入
              </div>
            </div>
          </CardContent>
        </Card>

        <Card variant="bordered">
          <CardHeader className="flex items-center justify-between">
            <h2 className="font-semibold text-sm sm:text-base">老鼠仓配置</h2>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={addRatWallet}
              disabled={ratWallets.length >= 5}
              className="text-xs sm:text-sm px-2 sm:px-3"
            >
              + 添加钱包
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            {ratWallets.map((wallet, index) => (
              <div
                key={index}
                className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 sm:p-4 bg-dark-800 rounded-lg"
              >
                <div className="flex-1 grid grid-cols-2 gap-2 sm:gap-4">
                  <Input
                    label={`钱包 ${index + 1} 余额`}
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={wallet.balance}
                    onChange={(e) =>
                      updateRatWallet(index, 'balance', parseFloat(e.target.value) || 0)
                    }
                    className="text-sm"
                  />
                  <Input
                    label="买入量"
                    type="number"
                    step="0.1"
                    min="0"
                    max={wallet.balance}
                    value={wallet.buyAmount}
                    onChange={(e) =>
                      updateRatWallet(index, 'buyAmount', parseFloat(e.target.value) || 0)
                    }
                    className="text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeRatWallet(index)}
                  className="text-dark-400 hover:text-danger transition-colors text-xs sm:text-sm sm:mt-6 self-end sm:self-auto"
                >
                  删除
                </button>
              </div>
            ))}
            {ratWallets.length === 0 && (
              <p className="text-dark-400 text-center py-3 sm:py-4 text-xs sm:text-sm">
                暂无老鼠仓，点击上方添加
              </p>
            )}
          </CardContent>
        </Card>

        <Card variant="bordered">
          <CardContent>
            <div className="flex justify-between items-center">
              <span className="text-dark-300 text-sm sm:text-base">初始总资金</span>
              <span className="text-lg sm:text-xl font-bold text-primary-500">
                {totalInitialBnb.toFixed(2)} BNB
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-4">
          <Button type="button" variant="secondary" onClick={() => router.back()} className="text-xs sm:text-sm py-2 sm:py-2.5">
            返回
          </Button>
          <Button onClick={handleStart} disabled={isLoading} className="text-xs sm:text-sm py-2 sm:py-2.5">
            {isLoading ? '创建中...' : '开始操盘'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function ConfigPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-dark-400">加载中...</div>}>
      <ConfigPageContent />
    </Suspense>
  )
}
