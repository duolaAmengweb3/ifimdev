import { Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import * as authService from '../services/authService.js'
import { AuthRequest } from '../middlewares/auth.js'
import { AppError } from '../middlewares/errorHandler.js'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  nickname: z.string().optional()
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
})

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const data = registerSchema.parse(req.body)
    const result = await authService.register(data.email, data.password, data.nickname)
    res.status(201).json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError('Invalid input', 400))
    } else {
      next(error)
    }
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body)
    const result = await authService.login(data.email, data.password)
    res.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      next(new AppError('Invalid input', 400))
    } else {
      next(error)
    }
  }
}

export async function getMe(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await authService.getMe(req.userId!)
    res.json(user)
  } catch (error) {
    next(error)
  }
}
