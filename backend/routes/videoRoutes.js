import { Router } from 'express'
import { getCategories, getTopics, search, textSearch, getVideo, reportVideo } from '../controllers/videoController.js'
import protect from '../middleware/authMiddleware.js'

const router = Router()

// Public – categories (used on welcome page too)
router.get('/categories', getCategories)

// Protected – students must be logged in
router.get('/topics',          protect, getTopics)
router.get('/search',          protect, search)
router.get('/text-search',     protect, textSearch)
router.get('/:youtubeId',      protect, getVideo)
router.post('/:youtubeId/report', protect, reportVideo)

export default router
