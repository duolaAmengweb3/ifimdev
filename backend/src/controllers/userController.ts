import { Response, NextFunction } from 'express'
import { PrismaClient } from '@prisma/client'
import { AuthRequest } from '../middlewares/auth.js'

const prisma = new PrismaClient()

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        nickname: true,
        createdAt: true,
        _count: {
          select: {
            games: true
          }
        }
      }
    })

    const stats = await prisma.game.aggregate({
      where: {
        userId: req.userId,
        status: 'FINISHED'
      },
      _avg: {
        roi: true
      },
      _sum: {
        profit: true
      },
      _count: true
    })

    res.json({
      ...user,
      stats: {
        totalGames: stats._count,
        totalProfit: stats._sum.profit || 0,
        avgRoi: stats._avg.roi || 0
      }
    })
  } catch (error) {
    next(error)
  }
}
