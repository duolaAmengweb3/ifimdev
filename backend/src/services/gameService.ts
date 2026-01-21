import { PrismaClient } from '@prisma/client'
import { AppError } from '../middlewares/errorHandler.js'

const prisma = new PrismaClient()

interface RatWalletConfig {
  balance: number
  buyAmount: number
}

interface CreateGameData {
  tokenName: string
  ticker: string
  narrative: string[]
  initialMcTier: string
  devBuyAmount: number
  ratWallets: RatWalletConfig[]
  initialBnb: number
}

interface UpdateGameData {
  status?: string
  finalBnb?: number | null
  profit?: number | null
  roi?: number | null
  peakMc?: number | null
  finalMc?: number | null
  peakHolders?: number | null
  finalHolders?: number | null
  peakHeat?: number | null
  peakSuspicion?: number | null
  title?: string | null
  eventLog?: any[]
  actionLog?: any[]
  priceHistory?: any[]
  duration?: number | null
  endedAt?: Date | null
}

// 实时游戏状态同步数据
export interface SyncGameStateData {
  price: number
  mc: number
  holders: number
  heat: number
  suspicion: number
  devWallet?: any
  ratWallets: any[]
  elapsedTime: number
  priceHistory: any[]
  eventLog: any[]
  actionLog: any[]
  peakMc: number
  peakHolders: number
  peakHeat: number
  peakSuspicion: number
}

export async function createGame(userId: string, data: CreateGameData) {
  const game = await prisma.game.create({
    data: {
      userId,
      tokenName: data.tokenName,
      ticker: data.ticker,
      narrative: JSON.stringify(data.narrative),
      initialMcTier: data.initialMcTier,
      devBuyAmount: data.devBuyAmount,
      ratWallets: JSON.stringify(data.ratWallets),
      initialBnb: data.initialBnb,
      eventLog: '[]',
      actionLog: '[]',
      priceHistory: '[]'
    }
  })

  return transformGame(game)
}

export async function updateGame(gameId: string, userId: string, data: UpdateGameData) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })

  if (!game) {
    throw new AppError('Game not found', 404)
  }

  if (game.userId !== userId) {
    throw new AppError('Unauthorized', 403)
  }

  const updateData: any = { ...data }

  // Convert arrays to JSON strings for SQLite
  if (data.eventLog) updateData.eventLog = JSON.stringify(data.eventLog)
  if (data.actionLog) updateData.actionLog = JSON.stringify(data.actionLog)
  if (data.priceHistory) updateData.priceHistory = JSON.stringify(data.priceHistory)

  const updated = await prisma.game.update({
    where: { id: gameId },
    data: updateData
  })

  return transformGame(updated)
}

export async function getGamesByUser(userId: string) {
  const games = await prisma.game.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      tokenName: true,
      ticker: true,
      status: true,
      profit: true,
      roi: true,
      peakMc: true,
      title: true,
      createdAt: true,
      duration: true
    }
  })

  return games
}

// Public: Get all games (for launchpad display)
export async function getPublicGames() {
  const games = await prisma.game.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      tokenName: true,
      ticker: true,
      narrative: true,
      initialMcTier: true,
      status: true,
      initialBnb: true,
      peakMc: true,
      finalMc: true,
      roi: true,
      createdAt: true,
      user: {
        select: {
          nickname: true
        }
      }
    }
  })

  return games.map(game => ({
    ...game,
    narrative: JSON.parse(game.narrative || '[]'),
    creatorName: game.user?.nickname || 'Anonymous Dev'
  }))
}

// Public: Get single game details
export async function getPublicGameById(gameId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: {
      user: {
        select: {
          nickname: true
        }
      }
    }
  })

  if (!game) {
    throw new AppError('Game not found', 404)
  }

  return {
    ...transformGame(game),
    creatorName: game.user?.nickname || 'Anonymous Dev'
  }
}

export async function getGameById(gameId: string, userId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId }
  })

  if (!game) {
    throw new AppError('Game not found', 404)
  }

  if (game.userId !== userId) {
    throw new AppError('Unauthorized', 403)
  }

  return transformGame(game)
}

// 同步实时游戏状态（只有 owner 可以调用）
export async function syncGameState(gameId: string, userId: string, data: SyncGameStateData) {
  const game = await prisma.game.findUnique({ where: { id: gameId } })

  if (!game) {
    throw new AppError('Game not found', 404)
  }

  if (game.userId !== userId) {
    throw new AppError('Unauthorized', 403)
  }

  if (game.status !== 'PLAYING') {
    throw new AppError('Game is not active', 400)
  }

  const updated = await prisma.game.update({
    where: { id: gameId },
    data: {
      price: data.price,
      mc: data.mc,
      holders: data.holders,
      heat: data.heat,
      suspicion: data.suspicion,
      devWallet: JSON.stringify(data.devWallet),
      ratWallets: JSON.stringify(data.ratWallets),
      elapsedTime: data.elapsedTime,
      priceHistory: JSON.stringify(data.priceHistory),
      eventLog: JSON.stringify(data.eventLog),
      actionLog: JSON.stringify(data.actionLog),
      peakMc: data.peakMc,
      peakHolders: data.peakHolders,
      peakHeat: data.peakHeat,
      peakSuspicion: data.peakSuspicion,
      lastSyncAt: new Date(),
    }
  })

  return { success: true, lastSyncAt: updated.lastSyncAt }
}

// 获取游戏实时状态（公开，用于观众模式）
export async function getGameLiveState(gameId: string) {
  const game = await prisma.game.findUnique({
    where: { id: gameId },
    include: {
      user: {
        select: {
          id: true,
          nickname: true
        }
      }
    }
  })

  if (!game) {
    throw new AppError('Game not found', 404)
  }

  return {
    id: game.id,
    userId: game.userId,
    tokenName: game.tokenName,
    ticker: game.ticker,
    narrative: JSON.parse(game.narrative || '[]'),
    initialMcTier: game.initialMcTier,
    devBuyAmount: game.devBuyAmount,
    initialBnb: game.initialBnb,
    status: game.status,
    // 实时状态
    price: game.price,
    mc: game.mc,
    holders: game.holders,
    heat: game.heat,
    suspicion: game.suspicion,
    devWallet: game.devWallet ? JSON.parse(game.devWallet) : null,
    ratWallets: JSON.parse(game.ratWallets || '[]'),
    elapsedTime: game.elapsedTime,
    priceHistory: JSON.parse(game.priceHistory || '[]'),
    eventLog: JSON.parse(game.eventLog || '[]'),
    peakMc: game.peakMc,
    peakHolders: game.peakHolders,
    peakHeat: game.peakHeat,
    peakSuspicion: game.peakSuspicion,
    lastSyncAt: game.lastSyncAt,
    createdAt: game.createdAt,
    creatorName: game.user?.nickname || 'Anonymous Dev',
  }
}

// Transform database record to API response (parse JSON strings)
function transformGame(game: any) {
  return {
    ...game,
    narrative: JSON.parse(game.narrative || '[]'),
    ratWallets: JSON.parse(game.ratWallets || '[]'),
    eventLog: JSON.parse(game.eventLog || '[]'),
    actionLog: JSON.parse(game.actionLog || '[]'),
    priceHistory: JSON.parse(game.priceHistory || '[]')
  }
}
