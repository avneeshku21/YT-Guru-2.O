import { Router } from 'express'
import { register, login, logout, getMe, updateProfile, changePassword } from '../controllers/authController.js'
import protect from '../middleware/authMiddleware.js'

const router = Router()

// Public routes
router.post('/register', register)
router.post('/login',    login)
router.post('/logout',   logout)

// Protected routes
router.get('/me',           protect, getMe)
router.put('/profile',      protect, updateProfile)
router.put('/password',     protect, changePassword)

export default router
