'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useGameStore } from '@/stores/gameStore'
import { formatBnb, formatNumber } from '@/lib/utils'
import type { Wallet } from '@/types'
import { Wallet as WalletIcon, ShoppingCart, Tag, Zap } from 'lucide-react'

interface ActionPanelProps {
  className?: string
}

export function ActionPanel({ className }: ActionPanelProps) {
  const { devWallet, ratWallets, price, buy, sell, sellAll, isFinished } = useGameStore()
  const [selectedWallet, setSelectedWallet] = useState<'dev' | number>('dev')
  const [buyAmount, setBuyAmount] = useState('')

  const currentWallet: Wallet = selectedWallet === 'dev'
    ? devWallet
    : ratWallets[selectedWallet]

  const tokenValue = currentWallet.tokens * price

  const handleBuy = () => {
    const amount = parseFloat(buyAmount)
    if (amount > 0) {
      buy(selectedWallet, amount)
      setBuyAmount('')
    }
  }

  const handleSell = (percentage: number) => {
    sell(selectedWallet, percentage)
  }

  return (
    <div className={`space-y-6 ${className || ''}`}>
      {/* Wallet Selector */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedWallet('dev')}
          className={`flex-1 px-4 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all duration-300 border ${selectedWallet === 'dev'
              ? 'bg-primary-500 text-dark-950 border-primary-500 shadow-[0_0_15px_rgba(173,255,0,0.3)]'
              : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-slate-200'
            }`}
        >
          开发者钱包 (Dev)
        </button>
        {ratWallets.map((_, index) => (
          <button
            key={index}
            onClick={() => setSelectedWallet(index)}
            className={`flex-1 px-4 py-2.5 rounded-xl text-xs font-black whitespace-nowrap transition-all duration-300 border ${selectedWallet === index
                ? 'bg-amber-500 text-dark-950 border-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-slate-200'
              }`}
          >
            老鼠仓 {index + 1}
          </button>
        ))}
      </div>

      {/* Wallet Info Display */}
      <div className="relative p-4 sm:p-5 bg-[#0B1120] rounded-xl sm:rounded-2xl border border-slate-800 overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 bg-primary-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2 group-hover:bg-primary-500/10 transition-colors" />

        <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-0.5 sm:space-y-1">
            <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest">可用 BNB</span>
            <div className="font-mono text-xs sm:text-sm text-white font-bold">{formatBnb(currentWallet.balance)}</div>
          </div>
          <div className="space-y-0.5 sm:space-y-1">
            <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest">持有代币</span>
            <div className="font-mono text-xs sm:text-sm text-white font-bold">{formatNumber(currentWallet.tokens, 0)}</div>
          </div>
          <div className="space-y-0.5 sm:space-y-1">
            <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest">持仓价值</span>
            <div className="font-mono text-xs sm:text-sm text-primary-400 font-bold">{formatBnb(tokenValue)}</div>
          </div>
          <div className="space-y-0.5 sm:space-y-1">
            <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-widest">买入价</span>
            <div className="font-mono text-[9px] sm:text-[10px] text-slate-300 font-bold">{currentWallet.avgBuyPrice.toExponential(2)}</div>
          </div>
        </div>
      </div>

      {/* Buy Section */}
      <div className="space-y-2 sm:space-y-3">
        <div className="flex items-center gap-2 px-1">
          <ShoppingCart size={14} className="text-primary-500" />
          <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">买入 (Buy)</h3>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="number"
              step="0.1"
              min="0"
              placeholder="0.00"
              value={buyAmount}
              onChange={(e) => setBuyAmount(e.target.value)}
              disabled={isFinished}
              className="w-full bg-slate-900 border border-slate-700/50 focus:border-primary-500 outline-none pr-10 h-10 sm:h-12 rounded-lg sm:rounded-xl text-white font-mono px-3 sm:px-4 text-sm sm:text-base"
            />
            <span className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 text-[10px] sm:text-xs font-bold text-slate-500">BNB</span>
          </div>
          <button
            onClick={handleBuy}
            disabled={isFinished || !buyAmount || parseFloat(buyAmount) <= 0}
            className="px-4 sm:px-8 h-10 sm:h-12 rounded-lg sm:rounded-xl bg-primary-500 hover:bg-primary-400 disabled:opacity-50 disabled:hover:bg-primary-500 text-dark-950 font-black text-sm sm:text-base shadow-lg shadow-primary-500/20 active:scale-95 transition-all"
          >
            执行
          </button>
        </div>
        <div className="flex gap-1.5 sm:gap-2">
          {[0.1, 0.5, 1, 5].map((amount) => (
            <button
              key={amount}
              onClick={() => setBuyAmount(amount.toString())}
              disabled={isFinished}
              className="flex-1 py-1.5 sm:py-2 text-[9px] sm:text-[10px] font-bold bg-slate-800/50 text-slate-400 rounded-md sm:rounded-lg border border-slate-700/50 hover:bg-slate-700 hover:text-white transition-all"
            >
              {amount}
            </button>
          ))}
        </div>
      </div>

      {/* Sell Section */}
      <div className="space-y-3 sm:space-y-4 border-t border-slate-800/50 pt-4 sm:pt-5">
        <div className="flex items-center gap-2 px-1">
          <Tag size={14} className="text-rose-500" />
          <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest">卖出 (Sell)</h3>
        </div>

        {/* 按比例卖出按钮 - 更醒目 */}
        <div className="p-3 sm:p-4 bg-slate-900/80 rounded-xl sm:rounded-2xl border border-slate-700/50">
          <div className="text-[9px] sm:text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-2 sm:mb-3">按比例卖出</div>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {[25, 50, 75, 100].map((percentage) => (
              <button
                key={percentage}
                onClick={() => handleSell(percentage)}
                disabled={isFinished || currentWallet.tokens <= 0}
                className={`py-3 sm:py-4 rounded-lg sm:rounded-xl text-xs sm:text-sm font-black transition-all border-2 disabled:opacity-50 ${
                  percentage === 100
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/50 hover:bg-rose-500/30 hover:border-rose-500'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20 hover:border-amber-500/50'
                }`}
              >
                {percentage}%
              </button>
            ))}
          </div>
        </div>

        {/* 一键清仓 - 所有钱包 */}
        <div className="p-3 sm:p-4 bg-rose-500/5 rounded-xl sm:rounded-2xl border border-rose-500/20">
          <div className="text-[9px] sm:text-[10px] text-rose-400/70 font-bold uppercase tracking-widest mb-2 sm:mb-3">全部钱包清仓</div>
          <button
            className="w-full h-12 sm:h-14 rounded-lg sm:rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-50 text-white font-black text-sm sm:text-base shadow-lg shadow-rose-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            onClick={sellAll}
            disabled={isFinished}
          >
            <Zap size={18} />
            一键清仓 (所有钱包)
          </button>
        </div>
      </div>
    </div>
  )
}
