import type { EventPoolItem, GameEvent, OracleAdvice } from '@/types'
import { generateId } from './utils'

let eventPool: EventPoolItem[] = []

export async function loadEventPool(): Promise<EventPoolItem[]> {
  if (eventPool.length > 0) return eventPool

  try {
    const response = await fetch('/events/EVENT_POOL.json')
    const data = await response.json()
    eventPool = data.events
    return eventPool
  } catch (error) {
    console.error('Failed to load event pool:', error)
    return []
  }
}

export function checkForEvent(heat: number, suspicion: number): GameEvent | null {
  if (eventPool.length === 0) return null

  // Filter events by heat range
  const eligibleEvents = eventPool.filter(
    (e) => heat >= e.minHeat && heat <= e.maxHeat
  )

  if (eligibleEvents.length === 0) return null

  // 计算权重，根据热度和怀疑值动态调整
  const weights = eligibleEvents.map(event => {
    let weight = event.probability

    // 正面事件：热度越高权重越大
    if (event.type === 'kol_call' || event.type === 'whale_buy' || event.type === 'news') {
      // 检查是否为正面事件（priceMultiplier > 1）
      if (event.effect.priceMultiplier && event.effect.priceMultiplier > 1) {
        weight *= (heat / 40) * 1.5  // 热度 50 时权重为 1.875 倍
        weight *= Math.max(0.5, 1 - suspicion / 150)  // 怀疑值高时略微降低
      }
    }

    // 负面事件：热度越低或怀疑值越高，权重越大
    if (event.type === 'rug_alert' || event.type === 'fud' || event.type === 'whale_sell' || event.type === 'competition') {
      weight *= Math.max(0.3, (100 - heat) / 80)  // 热度低时负面事件更多
      weight *= 1 + suspicion / 80  // 怀疑值高时负面事件更多
    }

    return Math.max(weight, 0.01)  // 确保权重不为0
  })

  const totalWeight = weights.reduce((sum, w) => sum + w, 0)

  // 按权重随机选择一个事件
  let random = Math.random() * totalWeight
  for (let i = 0; i < eligibleEvents.length; i++) {
    random -= weights[i]
    if (random <= 0) {
      const event = eligibleEvents[i]
      return {
        id: generateId(),
        type: event.type,
        title: event.title,
        description: event.description,
        effect: event.effect,
        timestamp: Date.now(),
      }
    }
  }

  // 兜底返回最后一个事件
  const lastEvent = eligibleEvents[eligibleEvents.length - 1]
  return {
    id: generateId(),
    type: lastEvent.type,
    title: lastEvent.title,
    description: lastEvent.description,
    effect: lastEvent.effect,
    timestamp: Date.now(),
  }
}

export function getOracle(
  heat: number,
  suspicion: number,
  price: number,
  peakPrice: number,
  holdingPercentage: number
): OracleAdvice {
  const priceFromPeak = ((price - peakPrice) / peakPrice) * 100

  // High suspicion warning
  if (suspicion > 70) {
    return {
      sentiment: 'bearish',
      message: '怀疑值过高！散户可能在酝酿 FUD，建议尽快出货。',
      suggestedAction: '立即清仓或分批卖出',
    }
  }

  // Heat dying warning
  if (heat < 30) {
    return {
      sentiment: 'bearish',
      message: '热度正在消退，接盘侠越来越少。',
      suggestedAction: '考虑逐步出货',
    }
  }

  // Price dropped significantly
  if (priceFromPeak < -30) {
    return {
      sentiment: 'bearish',
      message: `价格距峰值已跌 ${Math.abs(priceFromPeak).toFixed(0)}%，趋势不妙。`,
      suggestedAction: '止损或等待反弹',
    }
  }

  // High heat, good time
  if (heat > 70 && holdingPercentage > 50) {
    return {
      sentiment: 'bullish',
      message: '热度高涨！但你持仓过重，可能引起怀疑。',
      suggestedAction: '适当减仓锁定利润',
    }
  }

  if (heat > 70) {
    return {
      sentiment: 'bullish',
      message: '市场情绪火热，散户正在 FOMO。',
      suggestedAction: '可以继续持有或小额加仓',
    }
  }

  // Neutral conditions
  if (heat > 50 && suspicion < 40) {
    return {
      sentiment: 'neutral',
      message: '市场平稳，没有明显趋势。',
      suggestedAction: '保持观望，等待时机',
    }
  }

  return {
    sentiment: 'neutral',
    message: '行情震荡中，注意风险控制。',
    suggestedAction: '谨慎操作',
  }
}

export function calculateTitle(roi: number): { title: string; description: string } {
  if (roi >= 500) {
    return { title: '传奇操盘手', description: '500%+ ROI，你已是币圈传奇' }
  }
  if (roi >= 200) {
    return { title: '大师操盘手', description: '200%+ ROI，你掌握了操盘的艺术' }
  }
  if (roi >= 100) {
    return { title: '专家级 Dev', description: '100%+ ROI，你懂得何时收手' }
  }
  if (roi >= 50) {
    return { title: '熟练 Dev', description: '50%+ ROI，你开始掌握规律' }
  }
  if (roi >= 0) {
    return { title: '普通 Dev', description: '保本出局，还需磨练' }
  }
  if (roi >= -50) {
    return { title: '韭菜 Dev', description: '亏损出局，下次小心' }
  }
  return { title: '自己被 Rug', description: '巨亏出局，你被自己 Rug 了' }
}
