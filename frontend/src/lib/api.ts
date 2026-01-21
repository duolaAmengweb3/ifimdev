import axios from 'axios'
import { API_URL } from './constants'
import type { User, Game, GameConfig } from '@/types'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        window.location.href = '/auth'
      }
    }
    return Promise.reject(error)
  }
)

// Auth
export async function register(email: string, password: string, nickname?: string) {
  const { data } = await api.post<{ user: User; token: string }>('/auth/register', {
    email,
    password,
    nickname,
  })
  return data
}

export async function login(email: string, password: string) {
  const { data } = await api.post<{ user: User; token: string }>('/auth/login', {
    email,
    password,
  })
  return data
}

export async function getMe() {
  const { data } = await api.get<User>('/auth/me')
  return data
}

// Games (authenticated)
export async function createGame(config: GameConfig) {
  const { data } = await api.post<Game>('/games', config)
  return data
}

export async function updateGame(id: string, gameData: Partial<Game>) {
  const { data } = await api.put<Game>(`/games/${id}`, gameData)
  return data
}

export async function getGames() {
  const { data } = await api.get<Game[]>('/games')
  return data
}

export async function getGame(id: string) {
  const { data } = await api.get<Game>(`/games/${id}`)
  return data
}

// 同步游戏状态到后端（只有 owner 可以调用）
export async function syncGameState(id: string, state: {
  price: number
  mc: number
  holders: number
  heat: number
  suspicion: number
  devWallet: any
  ratWallets: any[]
  elapsedTime: number
  priceHistory: any[]
  eventLog: any[]
  actionLog: any[]
  peakMc: number
  peakHolders: number
  peakHeat: number
  peakSuspicion: number
}) {
  const { data } = await api.post(`/games/${id}/sync`, state)
  return data
}

// Public games (no auth required)
export async function getPublicGames() {
  const { data } = await api.get<Game[]>('/games/public')
  return data
}

export async function getPublicGame(id: string) {
  const { data } = await api.get<Game>(`/games/public/${id}`)
  return data
}

// 获取游戏实时状态（公开，用于观众模式）
export interface GameLiveState {
  id: string
  userId: string
  tokenName: string
  ticker: string
  narrative: string[]
  initialMcTier: string
  devBuyAmount: number
  initialBnb: number
  status: string
  price: number | null
  mc: number | null
  holders: number | null
  heat: number | null
  suspicion: number | null
  devWallet: any
  ratWallets: any[]
  elapsedTime: number | null
  priceHistory: any[]
  eventLog: any[]
  peakMc: number | null
  peakHolders: number | null
  peakHeat: number | null
  peakSuspicion: number | null
  lastSyncAt: string | null
  createdAt: string
  creatorName: string
}

export async function getGameLiveState(id: string) {
  const { data } = await api.get<GameLiveState>(`/games/live/${id}`)
  return data
}

// Users
export async function getProfile() {
  const { data } = await api.get('/users/profile')
  return data
}

export default api
