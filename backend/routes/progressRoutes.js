import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import { recordWatch, markComplete, getAnalytics, getStreak } from '../controllers/progressController.js'

const router = Router()
router.use(protect)

router.post('/watch',       recordWatch)
router.post('/complete',    markComplete)
router.get('/analytics',    getAnalytics)
router.get('/streak',       getStreak)

export default router
