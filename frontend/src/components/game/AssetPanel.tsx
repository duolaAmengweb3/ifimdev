'use client'

import { useGameStore } from '@/stores/gameStore'
import { formatBnb, formatNumber, formatPercent } from '@/lib/utils'
import { Wallet as WalletIcon, TrendingUp, PieChart, Coins } from 'lucide-react'

interface AssetPanelProps {
  className?: string
}

export function AssetPanel({ className }: AssetPanelProps) {
  const { totalAssets, profit, roi, totalTokenValue } = useGameStore((state) => {
    const { devWallet, ratWallets, price, config } = state
    const totalTokens = devWallet.tokens + ratWallets.reduce((sum, w) => sum + w.tokens, 0)
    const totalTokenValue = totalTokens * price
    const totalBnb = devWallet.balance + ratWallets.reduce((sum, w) => sum + w.balance, 0)
    const totalAssets = totalBnb + totalTokenValue
    const initialBnb = config?.initialBnb || 0
    const profit = totalAssets - initialBnb
    const profitRoi = initialBnb > 0 ? (profit / initialBnb) * 100 : 0

    return { totalAssets, profit, roi: profitRoi, totalTokenValue }
  })

  return (
    <div className={`space-y-3 sm:space-y-4 ${className || ''}`}>
      <div className="grid grid-cols-2 gap-2 sm:gap-4">
        <div className="p-3 sm:p-4 bg-slate-800/40 rounded-xl sm:rounded-2xl border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2 text-slate-400">
            <WalletIcon size={12} className="text-primary-500 sm:w-[14px] sm:h-[14px]" />
            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">总资产</span>
          </div>
          <div className="text-base sm:text-xl font-black text-white font-mono leading-none">
            {formatBnb(totalAssets)}
          </div>
        </div>

        <div className="p-3 sm:p-4 bg-slate-800/40 rounded-xl sm:rounded-2xl border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2 text-slate-400">
            <TrendingUp size={12} className={`sm:w-[14px] sm:h-[14px] ${profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`} />
            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">总盈亏</span>
          </div>
          <div className={`text-base sm:text-xl font-black font-mono leading-none ${profit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {profit >= 0 ? '+' : ''}{formatBnb(profit)}
          </div>
        </div>

        <div className="p-3 sm:p-4 bg-slate-800/40 rounded-xl sm:rounded-2xl border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2 text-slate-400">
            <PieChart size={12} className="text-amber-400 sm:w-[14px] sm:h-[14px]" />
            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">ROI</span>
          </div>
          <div className={`text-base sm:text-xl font-black font-mono leading-none ${roi >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {formatPercent(roi)}
          </div>
        </div>

        <div className="p-3 sm:p-4 bg-slate-800/40 rounded-xl sm:rounded-2xl border border-slate-700/50 hover:bg-slate-800/60 transition-colors">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2 text-slate-400">
            <Coins size={12} className="text-blue-400 sm:w-[14px] sm:h-[14px]" />
            <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">持仓</span>
          </div>
          <div className="text-base sm:text-xl font-black text-white font-mono leading-none">
            {formatBnb(totalTokenValue)}
          </div>
        </div>
      </div>
    </div>
  )
}
