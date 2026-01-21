export const MC_TIERS = [
  { id: 'micro', label: '微盘 (5-10K)', minMc: 5000, maxMc: 10000 },
  { id: 'small', label: '小盘 (10-30K)', minMc: 10000, maxMc: 30000 },
  { id: 'medium', label: '中盘 (30-100K)', minMc: 30000, maxMc: 100000 },
  { id: 'large', label: '大盘 (100K+)', minMc: 100000, maxMc: 300000 },
]

export const NARRATIVES = [
  { id: 'ai', label: 'AI 概念', heatBonus: 1.2 },
  { id: 'animal', label: '动物 Meme', heatBonus: 1.0 },
  { id: 'celebrity', label: '名人概念', heatBonus: 1.3 },
  { id: 'gaming', label: '游戏概念', heatBonus: 1.1 },
  { id: 'defi', label: 'DeFi', heatBonus: 0.9 },
  { id: 'nft', label: 'NFT', heatBonus: 0.8 },
  { id: 'politics', label: '政治/时事', heatBonus: 1.4 },
  { id: 'culture', label: '文化 Meme', heatBonus: 1.0 },
]

export const TITLES: Record<string, { minRoi: number; label: string; description: string }> = {
  legend: { minRoi: 500, label: '传奇操盘手', description: '500%+ ROI，你已是币圈传奇' },
  master: { minRoi: 200, label: '大师操盘手', description: '200%+ ROI，你掌握了操盘的艺术' },
  expert: { minRoi: 100, label: '专家级 Dev', description: '100%+ ROI，你懂得何时收手' },
  skilled: { minRoi: 50, label: '熟练 Dev', description: '50%+ ROI，你开始掌握规律' },
  average: { minRoi: 0, label: '普通 Dev', description: '保本出局，还需磨练' },
  loser: { minRoi: -50, label: '韭菜 Dev', description: '亏损出局，下次小心' },
  rugged: { minRoi: -100, label: '自己被 Rug', description: '巨亏出局，你被自己 Rug 了' },
}

export const GAME_CONFIG = {
  tickInterval: 1000,
  baseVolatility: 0.02,
  eventCheckInterval: 5000,
  maxSuspicion: 100,
  suspicionThreshold: 80,
  initialHolders: 10,
  holderGrowthBase: 0.1,
  priceImpactFactor: 0.001,
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
