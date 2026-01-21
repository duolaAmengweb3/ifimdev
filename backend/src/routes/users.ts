import { Router } from 'express'
import * as userController from '../controllers/userController.js'
import { authMiddleware } from '../middlewares/auth.js'

const router = Router()

router.use(authMiddleware)

router.get('/profile', userController.getProfile)

export default router
