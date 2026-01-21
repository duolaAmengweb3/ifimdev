import express from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.js'
import gamesRoutes from './routes/games.js'
import usersRoutes from './routes/users.js'
import { errorHandler } from './middlewares/errorHandler.js'

const app = express()

// CORS configuration - allow multiple origins
const allowedOrigins = [
  'http://localhost:3000',
  'https://ifimdev.vercel.app',
  process.env.CORS_ORIGIN
].filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true)
    if (allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true)
    }
    callback(null, true) // Allow all for now
  },
  credentials: true
}))

app.use(express.json())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/games', gamesRoutes)
app.use('/api/users', usersRoutes)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// Error handler
app.use(errorHandler)

export default app
