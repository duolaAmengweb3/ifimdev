import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GameState, GameConfig, PriceBar, GameEvent, PlayerAction, Wallet, Settlement } from '@/types'
import { GAME_CONFIG, TITLES } from '@/lib/constants'

interface GameStore extends GameState {
  config: GameConfig | null
  gameId: string | null

  // Initialization
  initGame: (config: GameConfig, gameId: string) => void

  // Game loop
  tick: () => void

  // Player actions
  buy: (walletIndex: 'dev' | number, amount: number) => void
  sell: (walletIndex: 'dev' | number, percentage: number) => void
  sellAll: () => void

  // Events
  addEvent: (event: GameEvent) => void

  // Game control
  pause: () => void
  resume: () => void
  finish: () => void

  // Settlement
  getSettlement: () => Settlement

  // Reset
  reset: () => void
}

const initialState: Omit<GameStore, 'config' | 'gameId' | 'initGame' | 'tick' | 'buy' | 'sell' | 'sellAll' | 'addEvent' | 'pause' | 'resume' | 'finish' | 'getSettlement' | 'reset'> = {
  price: 0,
  mc: 0,
  holders: 10,
  heat: 50,
  suspicion: 0,
  devWallet: { address: 'dev', balance: 0, tokens: 0, avgBuyPrice: 0 },
  ratWallets: [],
  elapsedTime: 0,
  isPaused: false,
  isFinished: false,
  priceHistory: [],
  eventLog: [],
  actionLog: [],
  peakMc: 0,
  peakHolders: 10,
  peakHeat: 50,
  peakSuspicion: 0,
}

// 获取当前 Unix 时间戳（秒）
function getCurrentTimestamp(): number {
  return Math.floor(Date.now() / 1000)
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
  ...initialState,
  config: null,
  gameId: null,

  initGame: (config: GameConfig, gameId: string) => {
    const initialPrice = getInitialPrice(config.initialMcTier)
    const totalSupply = 1_000_000_000

    // Dev 有初始资金限制 - 等于 devBuyAmount * 3，这样还有余地继续操作
    const devInitialBalance = config.devBuyAmount * 3

    // Dev buys tokens
    const devTokens = config.devBuyAmount / initialPrice
    const devWallet: Wallet = {
      address: 'dev',
      balance: devInitialBalance - config.devBuyAmount, // 扣除初始买入后的余额
      tokens: devTokens,
      avgBuyPrice: initialPrice,
    }

    // Rat wallets buy
    const ratWallets: Wallet[] = config.ratWallets.map((rw, i) => {
      const tokens = rw.buyAmount / initialPrice
      return {
        address: `rat_${i}`,
        balance: rw.balance - rw.buyAmount,
        tokens,
        avgBuyPrice: initialPrice,
      }
    })

    const totalTokensBought = devTokens + ratWallets.reduce((sum, w) => sum + w.tokens, 0)
    const priceAfterBuys = initialPrice * (1 + totalTokensBought / totalSupply * 10)

    // 使用真实 Unix 时间戳
    const startTime = getCurrentTimestamp()

    set({
      config,
      gameId,
      price: priceAfterBuys,
      mc: priceAfterBuys * totalSupply,
      holders: 10 + ratWallets.length + 1,
      heat: 50,
      suspicion: 0,
      devWallet,
      ratWallets,
      elapsedTime: 0,
      isPaused: false,
      isFinished: false,
      priceHistory: [{
        time: startTime,
        open: priceAfterBuys,  // 使用相同价格避免第一根 K 线过大
        high: priceAfterBuys,
        low: priceAfterBuys,
        close: priceAfterBuys,
        volume: config.devBuyAmount + config.ratWallets.reduce((sum, rw) => sum + rw.buyAmount, 0),
      }],
      eventLog: [],
      actionLog: [],
      peakMc: priceAfterBuys * totalSupply,
      peakHolders: 10 + ratWallets.length + 1,
      peakHeat: 50,
      peakSuspicion: 0,
    })
  },

  tick: () => {
    const state = get()
    if (state.isPaused || state.isFinished) return

    const { price, heat, holders, suspicion, elapsedTime, priceHistory, eventLog } = state
    const totalSupply = 1_000_000_000

    let newSuspicion = suspicion
    let newHeat = heat
    let newPrice = price
    let newHolders = holders
    let newEventLog = [...eventLog]

    // ============ 怀疑值惩罚机制 ============
    // 怀疑值 > 70% 时，有概率触发链上侦探曝光
    if (suspicion > 70) {
      const exposureChance = (suspicion - 70) / 100 * 0.05 // 怀疑值80%时有0.5%概率，90%时有1%概率
      if (Math.random() < exposureChance) {
        // 触发曝光事件！
        const panicSelloff = 0.1 + Math.random() * 0.2 // 10-30% 价格暴跌
        newPrice = price * (1 - panicSelloff)
        newHeat = Math.max(10, heat - 30) // 热度暴跌
        newHolders = Math.max(10, Math.floor(holders * 0.7)) // 30% 持有人离场
        newEventLog.push({
          id: `exposure_${Date.now()}`,
          type: 'exposure',
          title: '链上侦探曝光',
          description: `@ChainDetective 发推：发现可疑钱包关联，疑似老鼠仓！散户恐慌性抛售...`,
          effect: { heat: -30, suspicion: 10, priceMultiplier: 1 - panicSelloff, holderChange: -Math.floor(holders * 0.3) },
          timestamp: elapsedTime,
        })
        newSuspicion = Math.min(100, suspicion + 10) // 曝光后怀疑值继续上升
      }
    }

    // ============ 黑天鹅事件 ============
    // 每 tick 有小概率触发黑天鹅
    if (Math.random() < 0.002) { // 0.2% 概率
      const blackSwanEvents = [
        { title: '大户砸盘', desc: '某巨鲸钱包突然抛售大量代币！', priceImpact: -0.15, heatImpact: -20, holderImpact: -0.1 },
        { title: '交易所风险提示', desc: '某CEX将该代币标记为高风险资产', priceImpact: -0.1, heatImpact: -15, holderImpact: -0.05 },
        { title: '合约漏洞传闻', desc: '社区传出合约存在后门的消息...', priceImpact: -0.2, heatImpact: -25, holderImpact: -0.15 },
        { title: 'KOL翻车', desc: '之前喊单的KOL被曝收钱推广，粉丝愤怒离场', priceImpact: -0.12, heatImpact: -20, holderImpact: -0.08 },
      ]
      const event = blackSwanEvents[Math.floor(Math.random() * blackSwanEvents.length)]
      newPrice = newPrice * (1 + event.priceImpact)
      newHeat = Math.max(10, newHeat + event.heatImpact)
      newHolders = Math.max(10, Math.floor(newHolders * (1 + event.holderImpact)))
      newEventLog.push({
        id: `blackswan_${Date.now()}`,
        type: 'black_swan',
        title: `⚠️ ${event.title}`,
        description: event.desc,
        effect: { heat: event.heatImpact, priceMultiplier: 1 + event.priceImpact },
        timestamp: elapsedTime,
      })
    }

    // ============ 散户变聪明 - 根据怀疑值调整行为 ============
    let tradeImpact = 0
    let tradeVolume = 0

    const tradeChance = Math.random()
    if (tradeChance < 0.7) {
      // 怀疑值影响散户买入意愿：怀疑值越高，买入概率越低
      const suspicionPenalty = suspicion / 100 * 0.5 // 怀疑值100%时，买入概率降低50%
      const adjustedBuyChance = Math.max(0.1, (newHeat / 100) - suspicionPenalty)
      const isBuy = Math.random() < adjustedBuyChance

      // 怀疑值高时，散户交易量也会减少（观望情绪）
      const volumeMultiplier = 1 - (suspicion / 100 * 0.5)
      const tradeSize = newPrice * (Math.random() * 0.5 + 0.1) * (newHeat / 50) * volumeMultiplier

      if (isBuy) {
        const tokensBought = tradeSize / newPrice
        tradeImpact = (tokensBought / totalSupply) * 5
        tradeVolume = tradeSize
      } else {
        // 怀疑值高时，散户卖出更猛
        const panicMultiplier = 1 + (suspicion / 100 * 0.5) // 怀疑值100%时，卖出量增加50%
        const tokensSold = tradeSize * panicMultiplier / newPrice
        tradeImpact = -(tokensSold / totalSupply) * 5
        tradeVolume = tradeSize * panicMultiplier
      }
    }

    // Price movement based on heat, randomness and trade impact
    const heatFactor = (newHeat - 50) / 100
    const randomFactor = (Math.random() - 0.5) * GAME_CONFIG.baseVolatility * 2
    const priceChange = newPrice * (heatFactor * 0.01 + randomFactor + tradeImpact)
    newPrice = Math.max(newPrice + priceChange, newPrice * 0.001)
    const newMc = newPrice * totalSupply

    // Holder growth based on heat (怀疑值高时持有人增长更慢)
    const holderGrowthPenalty = suspicion / 100 * 0.5
    const holderGrowth = newHeat > 50
      ? Math.floor(Math.random() * (newHeat / 20) * (1 - holderGrowthPenalty))
      : -Math.floor(Math.random() * Math.max(0, (50 - newHeat) / 30) * (1 + holderGrowthPenalty))
    newHolders = Math.max(10, newHolders + holderGrowth)

    // ============ 热度快速衰减 ============
    // 基础衰减从 0.1 提升到 0.5，加上随机波动
    const heatDecay = 0.5 + Math.random() * 0.3 // 0.5-0.8 每秒
    newHeat = Math.max(10, Math.min(100, newHeat - heatDecay + (Math.random() - 0.5) * 1.5))

    // Update K-line with real Unix timestamp
    const currentTimestamp = getCurrentTimestamp()
    const lastBar = priceHistory[priceHistory.length - 1]

    let newPriceHistory = [...priceHistory]
    if (currentTimestamp > (lastBar?.time || 0)) {
      newPriceHistory.push({
        time: currentTimestamp,
        open: lastBar?.close || newPrice,
        high: newPrice,
        low: newPrice,
        close: newPrice,
        volume: tradeVolume,
      })
    } else if (newPriceHistory.length > 0) {
      const currentBar = newPriceHistory[newPriceHistory.length - 1]
      currentBar.high = Math.max(currentBar.high, newPrice)
      currentBar.low = Math.min(currentBar.low, newPrice)
      currentBar.close = newPrice
      currentBar.volume += tradeVolume
    }

    set({
      price: newPrice,
      mc: newMc,
      holders: newHolders,
      heat: newHeat,
      suspicion: newSuspicion,
      elapsedTime: elapsedTime + 1,
      priceHistory: newPriceHistory,
      eventLog: newEventLog,
      peakMc: Math.max(state.peakMc, newMc),
      peakHolders: Math.max(state.peakHolders, newHolders),
      peakHeat: Math.max(state.peakHeat, newHeat),
      peakSuspicion: Math.max(state.peakSuspicion, newSuspicion),
    })
  },

  buy: (walletIndex: 'dev' | number, amount: number) => {
    const state = get()
    const { price, suspicion, actionLog, elapsedTime, mc } = state
    const totalSupply = 1_000_000_000

    // ============ 大额交易滑点机制 ============
    // 计算交易占当前市值的比例
    const tradeRatio = amount / (mc / 1000) // 假设流动性是市值的千分之一
    // 大额交易滑点：交易比例越大，滑点越大
    const slippageMultiplier = 1 + Math.min(tradeRatio * 0.5, 0.3) // 最大30%滑点
    const effectivePrice = price * slippageMultiplier // 实际成交价更高

    const tokensToBuy = amount / effectivePrice
    const priceImpact = tokensToBuy / totalSupply * 10 * slippageMultiplier // 价格影响也按滑点放大
    const newPrice = price * (1 + priceImpact)

    // ============ 大额交易怀疑值惩罚 ============
    // 基础怀疑值 + 大额交易额外怀疑值
    const baseSuspicion = walletIndex === 'dev' ? 5 : 3
    const largeTradeSuspicion = tradeRatio > 0.1 ? Math.floor(tradeRatio * 20) : 0 // 大额交易额外增加怀疑值
    const totalSuspicionIncrease = baseSuspicion + largeTradeSuspicion

    if (walletIndex === 'dev') {
      const devWallet = { ...state.devWallet }

      // Dev 钱包也需要检查余额
      if (devWallet.balance < amount) return

      const totalTokens = devWallet.tokens + tokensToBuy
      devWallet.avgBuyPrice = (devWallet.avgBuyPrice * devWallet.tokens + effectivePrice * tokensToBuy) / totalTokens
      devWallet.tokens = totalTokens
      devWallet.balance -= amount // Dev钱包扣除余额

      set({
        price: newPrice,
        mc: newPrice * totalSupply,
        devWallet,
        suspicion: Math.min(100, suspicion + totalSuspicionIncrease),
        actionLog: [...actionLog, { type: 'buy', wallet: 'dev', amount, price: effectivePrice, timestamp: elapsedTime }],
        peakSuspicion: Math.max(state.peakSuspicion, suspicion + totalSuspicionIncrease),
      })
    } else {
      const ratWallets = [...state.ratWallets]
      const wallet = { ...ratWallets[walletIndex] }

      if (wallet.balance < amount) return

      const totalTokens = wallet.tokens + tokensToBuy
      wallet.avgBuyPrice = (wallet.avgBuyPrice * wallet.tokens + effectivePrice * tokensToBuy) / totalTokens
      wallet.tokens = totalTokens
      wallet.balance -= amount
      ratWallets[walletIndex] = wallet

      set({
        price: newPrice,
        mc: newPrice * totalSupply,
        ratWallets,
        suspicion: Math.min(100, suspicion + totalSuspicionIncrease),
        actionLog: [...actionLog, { type: 'buy', wallet: walletIndex, amount, price: effectivePrice, timestamp: elapsedTime }],
        peakSuspicion: Math.max(state.peakSuspicion, suspicion + totalSuspicionIncrease),
      })
    }
  },

  sell: (walletIndex: 'dev' | number, percentage: number) => {
    const state = get()
    const { price, heat, suspicion, actionLog, elapsedTime, mc } = state
    const totalSupply = 1_000_000_000

    if (walletIndex === 'dev') {
      const devWallet = { ...state.devWallet }
      const tokensToSell = devWallet.tokens * (percentage / 100)

      // ============ 大额卖出滑点机制 ============
      const sellValue = tokensToSell * price
      const tradeRatio = sellValue / (mc / 1000)
      const slippageMultiplier = 1 - Math.min(tradeRatio * 0.3, 0.2) // 大额卖出价格更差，最多20%滑点
      const effectivePrice = price * slippageMultiplier
      const bnbReceived = tokensToSell * effectivePrice

      const priceImpact = tokensToSell / totalSupply * 10 * (1 + tradeRatio * 0.5) // 大额卖出价格影响更大
      const newPrice = price * (1 - priceImpact)

      devWallet.tokens -= tokensToSell
      devWallet.balance += bnbReceived

      // ============ 卖出怀疑值惩罚加重 ============
      // Dev 大额卖出非常可疑
      const baseSuspicion = percentage > 50 ? 20 : percentage > 20 ? 12 : 5
      const largeTradeSuspicion = tradeRatio > 0.1 ? Math.floor(tradeRatio * 30) : 0
      const totalSuspicionIncrease = baseSuspicion + largeTradeSuspicion

      // 热度下降也更剧烈
      const heatDrop = percentage / 5 + (tradeRatio > 0.1 ? 10 : 0)

      set({
        price: Math.max(newPrice, price * 0.001),
        mc: newPrice * totalSupply,
        devWallet,
        heat: Math.max(10, heat - heatDrop),
        suspicion: Math.min(100, suspicion + totalSuspicionIncrease),
        actionLog: [...actionLog, { type: 'sell', wallet: 'dev', amount: bnbReceived, price: effectivePrice, timestamp: elapsedTime }],
        peakSuspicion: Math.max(state.peakSuspicion, suspicion + totalSuspicionIncrease),
      })
    } else {
      const ratWallets = [...state.ratWallets]
      const wallet = { ...ratWallets[walletIndex] }

      const tokensToSell = wallet.tokens * (percentage / 100)

      // 老鼠仓卖出滑点
      const sellValue = tokensToSell * price
      const tradeRatio = sellValue / (mc / 1000)
      const slippageMultiplier = 1 - Math.min(tradeRatio * 0.3, 0.2)
      const effectivePrice = price * slippageMultiplier
      const bnbReceived = tokensToSell * effectivePrice

      const priceImpact = tokensToSell / totalSupply * 10 * (1 + tradeRatio * 0.5)
      const newPrice = price * (1 - priceImpact)

      wallet.tokens -= tokensToSell
      wallet.balance += bnbReceived
      ratWallets[walletIndex] = wallet

      // 老鼠仓卖出怀疑值略低于Dev
      const baseSuspicion = percentage > 50 ? 15 : percentage > 20 ? 8 : 3
      const largeTradeSuspicion = tradeRatio > 0.1 ? Math.floor(tradeRatio * 20) : 0
      const totalSuspicionIncrease = baseSuspicion + largeTradeSuspicion

      const heatDrop = percentage / 8 + (tradeRatio > 0.1 ? 5 : 0)

      set({
        price: Math.max(newPrice, price * 0.001),
        mc: newPrice * totalSupply,
        ratWallets,
        heat: Math.max(10, heat - heatDrop),
        suspicion: Math.min(100, suspicion + totalSuspicionIncrease),
        actionLog: [...actionLog, { type: 'sell', wallet: walletIndex, amount: bnbReceived, price: effectivePrice, timestamp: elapsedTime }],
        peakSuspicion: Math.max(state.peakSuspicion, suspicion + totalSuspicionIncrease),
      })
    }
  },

  sellAll: () => {
    const state = get()
    const { price, actionLog, elapsedTime, devWallet, ratWallets, mc, heat, suspicion } = state
    const totalSupply = 1_000_000_000

    let totalTokensToSell = devWallet.tokens
    ratWallets.forEach(w => totalTokensToSell += w.tokens)

    // ============ 一键清仓滑点惩罚 - 非常严重 ============
    const sellValue = totalTokensToSell * price
    const tradeRatio = sellValue / (mc / 1000)
    // 一键清仓滑点更大：最多40%
    const slippageMultiplier = 1 - Math.min(tradeRatio * 0.5, 0.4)

    const priceImpact = totalTokensToSell / totalSupply * 10 * (1 + tradeRatio)
    const avgSellPrice = price * slippageMultiplier * (1 - priceImpact / 2)

    const newDevWallet = { ...devWallet }
    newDevWallet.balance += newDevWallet.tokens * avgSellPrice
    newDevWallet.tokens = 0

    const newRatWallets = ratWallets.map(w => ({
      ...w,
      balance: w.balance + w.tokens * avgSellPrice,
      tokens: 0,
    }))

    const newActions: PlayerAction[] = [
      { type: 'sell', wallet: 'dev', amount: devWallet.tokens * avgSellPrice, price: avgSellPrice, timestamp: elapsedTime },
      ...ratWallets.map((w, i) => ({
        type: 'sell' as const,
        wallet: i,
        amount: w.tokens * avgSellPrice,
        price: avgSellPrice,
        timestamp: elapsedTime,
      })),
    ]

    // 一键清仓怀疑值直接拉满
    const finalPrice = price * (1 - priceImpact)

    set({
      price: Math.max(finalPrice, price * 0.001),
      mc: finalPrice * totalSupply,
      devWallet: newDevWallet,
      ratWallets: newRatWallets,
      actionLog: [...actionLog, ...newActions],
      heat: Math.max(10, heat - 50), // 热度暴跌
      suspicion: 100, // 怀疑值拉满
      isFinished: true,
      peakSuspicion: 100,
    })
  },

  addEvent: (event: GameEvent) => {
    const state = get()
    const { heat, suspicion, price, holders, eventLog, priceHistory } = state
    const { effect } = event
    const totalSupply = 1_000_000_000

    const newHeat = Math.max(10, Math.min(100, heat + (effect.heat || 0)))
    const newSuspicion = Math.max(0, Math.min(100, suspicion + (effect.suspicion || 0)))
    const newPrice = price * (effect.priceMultiplier || 1)
    const newHolders = Math.max(10, holders + (effect.holderChange || 0))

    // 更新K线数据以反映价格变化
    let newPriceHistory = [...priceHistory]
    if (newPriceHistory.length > 0 && effect.priceMultiplier && effect.priceMultiplier !== 1) {
      const currentBar = { ...newPriceHistory[newPriceHistory.length - 1] }
      currentBar.high = Math.max(currentBar.high, newPrice)
      currentBar.low = Math.min(currentBar.low, newPrice)
      currentBar.close = newPrice
      currentBar.volume += Math.abs(newPrice - price) * 1000000 // 模拟成交量
      newPriceHistory[newPriceHistory.length - 1] = currentBar
    }

    set({
      heat: newHeat,
      suspicion: newSuspicion,
      price: newPrice,
      mc: newPrice * totalSupply,
      holders: newHolders,
      eventLog: [...eventLog, event],
      priceHistory: newPriceHistory,
      peakMc: Math.max(state.peakMc, newPrice * totalSupply),
      peakHeat: Math.max(state.peakHeat, newHeat),
      peakSuspicion: Math.max(state.peakSuspicion, newSuspicion),
      peakHolders: Math.max(state.peakHolders, newHolders),
    })
  },

  pause: () => set({ isPaused: true }),
  resume: () => set({ isPaused: false }),
  finish: () => set({ isFinished: true }),

  getSettlement: () => {
    const state = get()
    const { config, devWallet, ratWallets, elapsedTime, peakMc, mc, peakHolders, holders, peakHeat, peakSuspicion } = state

    const finalBnb = devWallet.balance + ratWallets.reduce((sum, w) => sum + w.balance, 0)
    const initialBnb = config?.initialBnb || 0
    const profit = finalBnb - initialBnb
    const roi = initialBnb > 0 ? (profit / initialBnb) * 100 : 0

    let title = 'average'
    for (const [key, value] of Object.entries(TITLES)) {
      if (roi >= value.minRoi) {
        title = key
        break
      }
    }

    return {
      initialBnb,
      finalBnb,
      profit,
      roi,
      peakMc,
      finalMc: mc,
      peakHolders,
      finalHolders: holders,
      peakHeat,
      peakSuspicion,
      duration: elapsedTime,
      title: TITLES[title].label,
      grade: title,
    }
  },

  reset: () => set({ ...initialState, config: null, gameId: null }),
}),
    {
      name: 'game-storage',
      // 只持久化关键状态，不包括函数
      partialize: (state) => ({
        config: state.config,
        gameId: state.gameId,
        price: state.price,
        mc: state.mc,
        holders: state.holders,
        heat: state.heat,
        suspicion: state.suspicion,
        devWallet: state.devWallet,
        ratWallets: state.ratWallets,
        elapsedTime: state.elapsedTime,
        isPaused: state.isPaused,
        isFinished: state.isFinished,
        priceHistory: state.priceHistory,
        eventLog: state.eventLog,
        actionLog: state.actionLog,
        peakMc: state.peakMc,
        peakHolders: state.peakHolders,
        peakHeat: state.peakHeat,
        peakSuspicion: state.peakSuspicion,
      }),
    }
  )
)

function getInitialPrice(tier: string): number {
  const prices: Record<string, number> = {
    micro: 0.000000005,
    small: 0.00000001,
    medium: 0.00000003,
    large: 0.0000001,
  }
  return prices[tier] || prices.micro
}
