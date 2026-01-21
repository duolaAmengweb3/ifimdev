import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { AppError } from '../middlewares/errorHandler.js'

const prisma = new PrismaClient()

// Generate a fake Ethereum-style wallet address
function generateWalletAddress(): string {
  const randomBytes = crypto.randomBytes(20)
  return '0x' + randomBytes.toString('hex')
}

export async function register(email: string, password: string, nickname?: string) {
  const existingUser = await prisma.user.findUnique({ where: { email } })

  if (existingUser) {
    throw new AppError('Email already registered', 400)
  }

  const hashedPassword = await bcrypt.hash(password, 10)
  const walletAddress = generateWalletAddress()

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      nickname,
      walletAddress
    }
  })

  const token = generateToken(user.id)

  return {
    user: {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      walletAddress: user.walletAddress
    },
    token
  }
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } })

  if (!user) {
    throw new AppError('Invalid credentials', 401)
  }

  const isValidPassword = await bcrypt.compare(password, user.password)

  if (!isValidPassword) {
    throw new AppError('Invalid credentials', 401)
  }

  const token = generateToken(user.id)

  return {
    user: {
      id: user.id,
      email: user.email,
      nickname: user.nickname,
      walletAddress: user.walletAddress
    },
    token
  }
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      nickname: true,
      walletAddress: true,
      createdAt: true
    }
  })

  if (!user) {
    throw new AppError('User not found', 404)
  }

  return user
}

function generateToken(userId: string) {
  return jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: '7d' })
}
