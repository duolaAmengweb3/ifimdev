export interface User {
  id: string
  email: string
  nickname: string | null
  walletAddress: string
  createdAt?: string
}

export interface Wallet {
  address: string
  balance: number
  tokens: number
  avgBuyPrice: number
}

export interface RatWalletConfig {
  balance: number
  buyAmount: number
}

export interface GameConfig {
  tokenName: string
  ticker: string
  narrative: string[]
  initialMcTier: string
  devBuyAmount: number
  ratWallets: RatWalletConfig[]
  initialBnb: number
}

export interface Game {
  id: string
  userId: string
  tokenName: string
  ticker: string
  narrative: string[]
  initialMcTier: string
  devBuyAmount: number
  ratWallets: RatWalletConfig[]
  status: GameStatus
  initialBnb: number
  finalBnb: number | null
  profit: number | null
  roi: number | null
  peakMc: number | null
  finalMc: number | null
  peakHolders: number | null
  finalHolders: number | null
  peakHeat: number | null
  peakSuspicion: number | null
  title: string | null
  eventLog: GameEvent[]
  actionLog: PlayerAction[]
  priceHistory: PriceBar[]
  duration: number | null
  createdAt: string
  endedAt: string | null
}

export type GameStatus = 'PLAYING' | 'FINISHED' | 'ABANDONED'

export interface GameState {
  price: number
  mc: number
  holders: number
  heat: number
  suspicion: number
  devWallet: Wallet
  ratWallets: Wallet[]
  elapsedTime: number
  isPaused: boolean
  isFinished: boolean
  priceHistory: PriceBar[]
  eventLog: GameEvent[]
  actionLog: PlayerAction[]
  peakMc: number
  peakHolders: number
  peakHeat: number
  peakSuspicion: number
}

export interface PriceBar {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface GameEvent {
  id: string
  type: EventType
  title: string
  description: string
  effect: EventEffect
  timestamp: number
}

export type EventType = 'kol_call' | 'whale_buy' | 'whale_sell' | 'fud' | 'news' | 'rug_alert' | 'competition' | 'manual' | 'exposure' | 'black_swan'

export interface EventEffect {
  heat?: number
  suspicion?: number
  priceMultiplier?: number
  holderChange?: number
  duration?: number
}

export interface PlayerAction {
  type: ActionType
  wallet: 'dev' | number
  amount: number
  price: number
  timestamp: number
}

export type ActionType = 'buy' | 'sell'

export interface EventPoolItem {
  id: string
  type: EventType
  title: string
  description: string
  probability: number
  minHeat: number
  maxHeat: number
  effect: EventEffect
}

export interface OracleAdvice {
  sentiment: 'bullish' | 'bearish' | 'neutral'
  message: string
  suggestedAction?: string
}

export interface Settlement {
  initialBnb: number
  finalBnb: number
  profit: number
  roi: number
  peakMc: number
  finalMc: number
  peakHolders: number
  finalHolders: number
  peakHeat: number
  peakSuspicion: number
  duration: number
  title: string
  grade: string
}
