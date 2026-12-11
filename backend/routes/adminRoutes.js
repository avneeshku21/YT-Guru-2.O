import { Router } from 'express'
import protect, { authorizeRoles } from '../middleware/authMiddleware.js'
import {
  listPending, listApproved, moderateVideo,
  listChannels, addChannel, toggleChannel, deleteChannel,
  listCategories, toggleCategory, addTopic, toggleTopic,
  listConfigs, getConfig, addConfigItem, removeConfigItem,
} from '../controllers/adminController.js'

const router = Router()
router.use(protect, authorizeRoles('admin'))

// ── Video moderation ──────────────────────────────────────────────────────
router.get('/videos/pending',                  listPending)
router.get('/videos/approved',                 listApproved)
router.patch('/videos/:youtubeId/moderate',    moderateVideo)

// ── Channel management ────────────────────────────────────────────────────
router.get('/channels',                        listChannels)
router.post('/channels',                       addChannel)
router.patch('/channels/:channelId/toggle',    toggleChannel)
router.delete('/channels/:channelId',          deleteChannel)

// ── Category & topic management ───────────────────────────────────────────
router.get('/categories',                      listCategories)
router.patch('/categories/:id/toggle',         toggleCategory)
router.post('/categories/:id/topics',          addTopic)
router.patch('/categories/:id/topics/:topicSlug/toggle', toggleTopic)

// ── Content config (blocklist / edu keywords) ─────────────────────────────
router.get('/config',                          listConfigs)
router.get('/config/:key',                     getConfig)
router.post('/config/:key/items',              addConfigItem)
router.delete('/config/:key/items',            removeConfigItem)

export default router
