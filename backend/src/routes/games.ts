import { Router } from 'express'
import * as gameController from '../controllers/gameController.js'
import { authMiddleware } from '../middlewares/auth.js'

const router = Router()

// Public routes (no auth required)
router.get('/public', gameController.getPublicGames)
router.get('/public/:id', gameController.getPublicGame)
router.get('/live/:id', gameController.getGameLiveState)  // 实时状态（观众模式）

// Protected routes (auth required)
router.post('/', authMiddleware, gameController.createGame)
router.put('/:id', authMiddleware, gameController.updateGame)
router.post('/:id/sync', authMiddleware, gameController.syncGameState)  // 同步状态
router.get('/', authMiddleware, gameController.getGames)
router.get('/:id', authMiddleware, gameController.getGame)

export default router
