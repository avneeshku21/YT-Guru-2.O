import { Router } from 'express'
import { getCategories, search, getVideo, reportVideo } from '../controllers/videoController.js'
import protect from '../middleware/authMiddleware.js'

const router = Router()

// Public – categories list (also used unauthenticated on the welcome page later)
router.get('/categories', getCategories)

// Protected – students must be logged in to search and watch
router.get('/search',       protect, search)
router.get('/:youtubeId',  protect, getVideo)
router.post('/:youtubeId/report', protect, reportVideo)

export default router
