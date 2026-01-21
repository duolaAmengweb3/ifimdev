'use client'

import { useGameStore } from '@/stores/gameStore'
import { formatBnb, formatNumber } from '@/lib/utils'
import { Wallet as WalletIcon } from 'lucide-react'

interface WalletDetailsProps {
    className?: string
}

export function WalletDetails({ className }: WalletDetailsProps) {
    const { devWallet, ratWallets, price } = useGameStore()

    return (
        <div className={`space-y-3 ${className || ''}`}>
            <div className="flex items-center gap-2 px-1 mb-2">
                <WalletIcon size={14} className="text-primary-500" />
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">钱包账户明细</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {/* Dev Wallet */}
                <div className="group p-4 bg-[#0B1120]/60 rounded-2xl border border-slate-800 hover:border-primary-500/30 transition-all duration-300">
                    <div className="flex justify-between items-center mb-3">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-primary-500 shadow-[0_0_8px_rgba(173,255,0,0.5)]" />
                            <span className="text-sm font-bold text-white">开发者钱包 (Dev)</span>
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-300">
                            {formatBnb(devWallet.balance + devWallet.tokens * price)}
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-900/50 p-2 rounded-xl border border-slate-800/50">
                            <div className="text-[9px] text-slate-500 font-bold uppercase mb-0.5">BNB 余额</div>
                            <div className="font-mono text-xs text-slate-200">{devWallet.balance.toFixed(4)}</div>
                        </div>
                        <div className="bg-slate-900/50 p-2 rounded-xl border border-slate-800/50">
                            <div className="text-[9px] text-slate-500 font-bold uppercase mb-0.5">代币数量</div>
                            <div className="font-mono text-xs text-slate-200">{formatNumber(devWallet.tokens, 0)}</div>
                        </div>
                    </div>
                </div>

                {/* Rat Wallets */}
                {ratWallets.map((wallet, index) => (
                    <div key={index} className="group p-4 bg-[#0B1120]/60 rounded-2xl border border-slate-800 hover:border-amber-500/30 transition-all duration-300">
                        <div className="flex justify-between items-center mb-3">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
                                <span className="text-sm font-bold text-white">老鼠仓 {index + 1}</span>
                            </div>
                            <span className="text-xs font-mono font-bold text-slate-300">
                                {formatBnb(wallet.balance + wallet.tokens * price)}
                            </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="bg-slate-900/50 p-2 rounded-xl border border-slate-800/50">
                                <div className="text-[9px] text-slate-500 font-bold uppercase mb-0.5">BNB 余额</div>
                                <div className="font-mono text-xs text-slate-200">{wallet.balance.toFixed(4)}</div>
                            </div>
                            <div className="bg-slate-900/50 p-2 rounded-xl border border-slate-800/50">
                                <div className="text-[9px] text-slate-500 font-bold uppercase mb-0.5">代币数量</div>
                                <div className="font-mono text-xs text-slate-200">{formatNumber(wallet.tokens, 0)}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
