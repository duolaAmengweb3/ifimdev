import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import * as gameService from '../services/gameService.js'
import { AuthRequest } from '../middlewares/auth.js'
import { AppError } from '../middlewares/errorHandler.js'

const createGameSchema = z.object({
  tokenName: z.string().min(1),
  ticker: z.string().min(1).max(10),
  narrative: z.array(z.string()),
  initialMcTier: z.string(),
  devBuyAmount: z.number().positive(),
  ratWallets: z.array(z.object({
    balance: z.number(),
    buyAmount: z.number()
  })),
  initialBnb: z.number().positive()
})

const updateGameSchema = z.object({
  status: z.enum(['PLAYING', 'FINISHED', 'ABANDONED']).optional(),
  finalBnb: z.number().nullish(),
  profit: z.number().nullish(),
  roi: z.number().nullish(),
  peakMc: z.number().nullish(),
  finalMc: z.number().nullish(),
  peakHolders: z.number().nullish(),
  finalHolders: z.number().nullish(),
  peakHeat: z.number().nullish(),
  peakSuspicion: z.number().nullish(),
  title: z.string().nullish(),
  eventLog: z.array(z.any()).optional(),
  actionLog: z.array(z.any()).optional(),
  priceHistory: z.array(z.any()).optional(),
  duration: z.number().nullish(),
  endedAt: z.string().datetime().nullish()
})

export async function createGame(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = createGameSchema.parse(req.body)
    const game = await gameService.createGame(req.userId!, data)
    res.status(201).json(game)
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError('Invalid input', 400))
    } else {
      next(error)
    }
  }
}

export async function updateGame(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = updateGameSchema.parse(req.body)
    const game = await gameService.updateGame(
      req.params.id,
      req.userId!,
      {
        ...data,
        endedAt: data.endedAt ? new Date(data.endedAt) : undefined
      }
    )
    res.json(game)
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('updateGame validation error:', JSON.stringify(error.errors, null, 2))
      next(new AppError('Invalid input', 400))
    } else {
      next(error)
    }
  }
}

export async function getGames(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const games = await gameService.getGamesByUser(req.userId!)
    res.json(games)
  } catch (error) {
    next(error)
  }
}

export async function getGame(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const game = await gameService.getGameById(req.params.id, req.userId!)
    res.json(game)
  } catch (error) {
    next(error)
  }
}

// Public endpoints (no auth required)
export async function getPublicGames(_req: Request, res: Response, next: NextFunction) {
  try {
    const games = await gameService.getPublicGames()
    res.json(games)
  } catch (error) {
    next(error)
  }
}

export async function getPublicGame(req: Request, res: Response, next: NextFunction) {
  try {
    const game = await gameService.getPublicGameById(req.params.id)
    res.json(game)
  } catch (error) {
    next(error)
  }
}

// 同步实时游戏状态 schema
const syncGameStateSchema = z.object({
  price: z.number(),
  mc: z.number(),
  holders: z.number(),
  heat: z.number(),
  suspicion: z.number(),
  devWallet: z.any(),
  ratWallets: z.array(z.any()),
  elapsedTime: z.number(),
  priceHistory: z.array(z.any()),
  eventLog: z.array(z.any()),
  actionLog: z.array(z.any()),
  peakMc: z.number(),
  peakHolders: z.number(),
  peakHeat: z.number(),
  peakSuspicion: z.number(),
})

// 同步实时游戏状态（只有 owner 可以调用）
export async function syncGameState(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = syncGameStateSchema.parse(req.body)
    const result = await gameService.syncGameState(req.params.id, req.userId!, data)
    res.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('syncGameState validation error:', JSON.stringify(error.errors, null, 2))
      next(new AppError('Invalid input', 400))
    } else {
      next(error)
    }
  }
}

// 获取游戏实时状态（公开，用于观众模式）
export async function getGameLiveState(req: Request, res: Response, next: NextFunction) {
  try {
    const game = await gameService.getGameLiveState(req.params.id)
    res.json(game)
  } catch (error) {
    next(error)
  }
}
