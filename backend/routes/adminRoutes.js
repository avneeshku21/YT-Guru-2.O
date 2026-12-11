import { Router } from 'express'
import protect, { authorizeRoles } from '../middleware/authMiddleware.js'
import { listPending, moderateVideo, listChannels, toggleChannel } from '../controllers/adminController.js'

const router = Router()

// All admin routes require authentication + admin role
router.use(protect, authorizeRoles('admin'))

router.get('/videos/pending',                    listPending)
router.patch('/videos/:youtubeId/moderate',      moderateVideo)
router.get('/channels',                          listChannels)
router.patch('/channels/:channelId/toggle',      toggleChannel)

export default router
