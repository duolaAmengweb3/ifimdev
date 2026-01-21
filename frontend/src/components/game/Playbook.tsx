'use client'

import { useState } from 'react'
import { useGameStore } from '@/stores/gameStore'
import { generateId } from '@/lib/utils'
import {
  Megaphone, TrendingUp, TrendingDown, Users, Flame, Sparkles,
  MessageCircle, Zap, DollarSign, Target, Clock, Shield,
  AlertTriangle, Rocket, Gift, Radio
} from 'lucide-react'
import type { GameEvent } from '@/types'

interface PlaybookAction {
  id: string
  category: 'narrative' | 'rhythm' | 'special'
  name: string
  description: string
  icon: React.ReactNode
  cooldown: number
  cost?: number
  effect: {
    heat?: number
    suspicion?: number
    priceMultiplier?: number
    holderChange?: number
  }
  eventTitle: string
  eventDescription: string
}

const PLAYBOOK_ACTIONS: PlaybookAction[] = [
  // 叙事类 - Narrative (拉盘)
  {
    id: 'tweet',
    category: 'narrative',
    name: '发推宣传',
    description: '发一条推特',
    icon: <MessageCircle size={14} />,
    cooldown: 8,
    effect: { heat: 6, suspicion: 2 },
    eventTitle: '📢 Dev 发推',
    eventDescription: '开发者发布了项目进展推文',
  },
  {
    id: 'shill_tg',
    category: 'narrative',
    name: 'TG群宣传',
    description: '在电报群发广告',
    icon: <Users size={14} />,
    cooldown: 12,
    effect: { heat: 10, suspicion: 4, holderChange: 5 },
    eventTitle: '📱 TG群推广',
    eventDescription: '代币信息在多个电报群传播',
  },
  {
    id: 'kol_small',
    category: 'narrative',
    name: '小KOL喊单',
    description: '请5K粉KOL喊单',
    icon: <Megaphone size={14} />,
    cooldown: 20,
    cost: 0.2,
    effect: { heat: 15, suspicion: 5, priceMultiplier: 1.05, holderChange: 8 },
    eventTitle: '🎤 小KOL喊单',
    eventDescription: '一个5K粉丝的KOL发推推荐',
  },
  {
    id: 'kol_medium',
    category: 'narrative',
    name: '中型KOL喊单',
    description: '请50K粉KOL喊单',
    icon: <Megaphone size={14} />,
    cooldown: 45,
    cost: 0.8,
    effect: { heat: 25, suspicion: 8, priceMultiplier: 1.12, holderChange: 20 },
    eventTitle: '🎤 中型KOL喊单',
    eventDescription: '50K粉丝的KOL说这是下一个百倍币',
  },
  {
    id: 'fake_news',
    category: 'narrative',
    name: '放利好消息',
    description: '发布合作消息',
    icon: <Sparkles size={14} />,
    cooldown: 60,
    effect: { heat: 20, suspicion: 15, priceMultiplier: 1.08 },
    eventTitle: '📰 重大利好',
    eventDescription: '团队宣布与知名项目达成合作',
  },
  {
    id: 'airdrop_hint',
    category: 'narrative',
    name: '暗示空投',
    description: '暗示会有空投',
    icon: <Gift size={14} />,
    cooldown: 30,
    effect: { heat: 12, suspicion: 6, holderChange: 10 },
    eventTitle: '🎁 空投预告',
    eventDescription: 'Dev暗示持有者将获得空投奖励',
  },

  // 节奏类 - Rhythm (控盘)
  {
    id: 'dev_buy',
    category: 'rhythm',
    name: 'Dev Buy',
    description: '小号买入拉盘',
    icon: <TrendingUp size={14} />,
    cooldown: 15,
    cost: 0.1,
    effect: { heat: 5, suspicion: 8, priceMultiplier: 1.04 },
    eventTitle: '💰 神秘钱包买入',
    eventDescription: '一个新钱包大量买入',
  },
  {
    id: 'fake_whale',
    category: 'rhythm',
    name: '假装巨鲸',
    description: '大额买入制造巨鲸假象',
    icon: <DollarSign size={14} />,
    cooldown: 30,
    cost: 0.5,
    effect: { heat: 18, suspicion: 12, priceMultiplier: 1.1, holderChange: 5 },
    eventTitle: '🐋 巨鲸进场',
    eventDescription: '检测到大额买入，社区沸腾',
  },
  {
    id: 'pump_candle',
    category: 'rhythm',
    name: '拉大阳线',
    description: '连续买入拉出大阳线',
    icon: <Rocket size={14} />,
    cooldown: 25,
    cost: 0.3,
    effect: { heat: 15, suspicion: 10, priceMultiplier: 1.08 },
    eventTitle: '🚀 大阳线',
    eventDescription: '价格快速拉升，FOMO情绪蔓延',
  },
  {
    id: 'absorb_sell',
    category: 'rhythm',
    name: '吸收抛压',
    description: '接住卖单稳住盘面',
    icon: <Shield size={14} />,
    cooldown: 20,
    cost: 0.2,
    effect: { heat: 3, suspicion: 4, priceMultiplier: 1.02 },
    eventTitle: '🛡️ 护盘',
    eventDescription: '有资金在关键位置接盘',
  },
  {
    id: 'make_wick',
    category: 'rhythm',
    name: '制造下影线',
    description: '快速砸盘后拉回',
    icon: <Target size={14} />,
    cooldown: 35,
    effect: { heat: 8, suspicion: 6, priceMultiplier: 0.98 },
    eventTitle: '📍 长下影线',
    eventDescription: '价格快速下探后被拉回，显示支撑强劲',
  },
  {
    id: 'slow_bleed',
    category: 'rhythm',
    name: '缓慢出货',
    description: '小额分批卖出',
    icon: <TrendingDown size={14} />,
    cooldown: 15,
    effect: { heat: -3, suspicion: 3, priceMultiplier: 0.98 },
    eventTitle: '📉 阴跌',
    eventDescription: '价格缓慢下滑',
  },

  // 特殊类 - Special
  {
    id: 'burn_tokens',
    category: 'special',
    name: '销毁代币',
    description: '销毁部分代币',
    icon: <Flame size={14} />,
    cooldown: 90,
    effect: { heat: 10, suspicion: -8, priceMultiplier: 1.03 },
    eventTitle: '🔥 代币销毁',
    eventDescription: '团队销毁了部分代币，供应量减少',
  },
  {
    id: 'lock_lp',
    category: 'special',
    name: '锁定LP',
    description: '宣布锁定LP',
    icon: <Clock size={14} />,
    cooldown: 120,
    effect: { heat: 8, suspicion: -15 },
    eventTitle: '🔒 LP已锁定',
    eventDescription: '团队宣布LP已锁定，社区信心增强',
  },
  {
    id: 'renounce',
    category: 'special',
    name: '放弃权限',
    description: '宣布放弃合约权限',
    icon: <Shield size={14} />,
    cooldown: 180,
    effect: { heat: 5, suspicion: -20 },
    eventTitle: '✅ 权限已放弃',
    eventDescription: '合约权限已放弃，完全去中心化',
  },
  {
    id: 'ama',
    category: 'special',
    name: '举办AMA',
    description: '在社群举办AMA',
    icon: <Radio size={14} />,
    cooldown: 60,
    effect: { heat: 12, suspicion: -5, holderChange: 8 },
    eventTitle: '🎙️ AMA活动',
    eventDescription: '团队举办AMA回答社区问题',
  },
  {
    id: 'counter_fud',
    category: 'special',
    name: '辟谣',
    description: '发布辟谣声明',
    icon: <AlertTriangle size={14} />,
    cooldown: 30,
    effect: { heat: 5, suspicion: -10 },
    eventTitle: '📣 官方辟谣',
    eventDescription: '团队发布声明澄清不实传言',
  },
]

const CATEGORY_NAMES: Record<string, string> = {
  narrative: '叙事拉盘',
  rhythm: '节奏控盘',
  special: '特殊操作',
}

export function Playbook() {
  const { addEvent, devWallet, isFinished, isPaused } = useGameStore()
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({})
  const [activeCategory, setActiveCategory] = useState<string>('narrative')

  const handleAction = (action: PlaybookAction) => {
    if (cooldowns[action.id] > 0 || isFinished || isPaused) return
    if (action.cost && devWallet.balance < action.cost) return

    const event: GameEvent = {
      id: generateId(),
      type: 'manual',
      title: action.eventTitle,
      description: action.eventDescription,
      effect: action.effect,
      timestamp: Date.now(),
    }
    addEvent(event)

    setCooldowns(prev => ({ ...prev, [action.id]: action.cooldown }))

    const timer = setInterval(() => {
      setCooldowns(prev => {
        const newCd = (prev[action.id] || 0) - 1
        if (newCd <= 0) {
          clearInterval(timer)
          const { [action.id]: _, ...rest } = prev
          return rest
        }
        return { ...prev, [action.id]: newCd }
      })
    }, 1000)
  }

  const filteredActions = PLAYBOOK_ACTIONS.filter(a => a.category === activeCategory)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <Zap size={14} className="text-amber-500" />
        <h3 className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest">操盘手册</h3>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1 bg-slate-800/30 p-1 rounded-lg">
        {Object.entries(CATEGORY_NAMES).map(([key, name]) => (
          <button
            key={key}
            onClick={() => setActiveCategory(key)}
            className={`flex-1 py-1.5 text-[9px] sm:text-[10px] font-bold rounded-md transition-all ${
              activeCategory === key
                ? 'bg-amber-500 text-dark-950'
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Actions Grid */}
      <div className="grid grid-cols-2 gap-1.5 max-h-[280px] overflow-y-auto scrollbar-thin pr-1">
        {filteredActions.map((action) => {
          const isOnCooldown = cooldowns[action.id] > 0
          const canAfford = !action.cost || devWallet.balance >= action.cost
          const isDisabled = isFinished || isPaused || isOnCooldown || !canAfford

          return (
            <button
              key={action.id}
              onClick={() => handleAction(action)}
              disabled={isDisabled}
              className={`relative p-2 rounded-lg text-left transition-all border ${
                isDisabled
                  ? 'bg-slate-800/20 border-slate-700/20 opacity-40 cursor-not-allowed'
                  : 'bg-slate-800/40 border-slate-700/50 hover:bg-amber-500/10 hover:border-amber-500/40 active:scale-95'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className={isDisabled ? 'text-slate-500' : 'text-amber-500'}>
                  {action.icon}
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold text-white truncate">
                  {action.name}
                </span>
              </div>
              <div className="text-[8px] text-slate-500 truncate">
                {action.description}
              </div>
              <div className="flex items-center gap-2 mt-1">
                {action.cost && (
                  <span className="text-[7px] sm:text-[8px] text-amber-500/70">
                    {action.cost}BNB
                  </span>
                )}
                <span className="text-[7px] sm:text-[8px] text-slate-600">
                  {action.cooldown}s
                </span>
              </div>

              {isOnCooldown && (
                <div className="absolute inset-0 bg-slate-900/90 rounded-lg flex items-center justify-center">
                  <span className="text-sm font-black text-slate-500">
                    {cooldowns[action.id]}s
                  </span>
                </div>
              )}
            </button>
          )
        })}
      </div>

      <div className="text-[8px] text-slate-600 text-center">
        操作会影响热度与怀疑值，谨慎使用
      </div>
    </div>
  )
}
