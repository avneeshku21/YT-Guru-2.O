import { Router } from 'express'
import protect, { authorizeRoles } from '../middleware/authMiddleware.js'
import {
  getStats,
  listUsers, getUserById, suspendUser, reactivateUser, deleteUser,
  listPending, listApproved, moderateVideo, discoverVideos,
  listChannels, addChannel, toggleChannel, deleteChannel,
  listCategories, createCategory, updateCategory, deleteCategory,
  toggleCategory, addTopic, toggleTopic,
  listConfigs, getConfig, addConfigItem, removeConfigItem,
} from '../controllers/adminController.js'

const router = Router()
router.use(protect, authorizeRoles('admin'))

// ── Platform stats ────────────────────────────────────────────────────────
router.get('/stats',                           getStats)

// ── User management ───────────────────────────────────────────────────────
router.get('/users',                           listUsers)
router.get('/users/:id',                       getUserById)
router.patch('/users/:id/suspend',             suspendUser)
router.patch('/users/:id/reactivate',          reactivateUser)
router.delete('/users/:id',                    deleteUser)

// ── Video moderation ──────────────────────────────────────────────────────
router.get('/videos/pending',                  listPending)
router.get('/videos/approved',                 listApproved)
router.patch('/videos/:youtubeId/moderate',    moderateVideo)

// ── Video discovery (admin proactive YouTube search) ─────────────────────
router.get('/discover',                        discoverVideos)

// ── Channel management ────────────────────────────────────────────────────
router.get('/channels',                        listChannels)
router.post('/channels',                       addChannel)
router.patch('/channels/:channelId/toggle',    toggleChannel)
router.delete('/channels/:channelId',          deleteChannel)

// ── Category & topic management ───────────────────────────────────────────
router.get('/categories',                      listCategories)
router.post('/categories',                     createCategory)
router.put('/categories/:id',                  updateCategory)
router.delete('/categories/:id',               deleteCategory)
router.patch('/categories/:id/toggle',         toggleCategory)
router.post('/categories/:id/topics',          addTopic)
router.patch('/categories/:id/topics/:topicSlug/toggle', toggleTopic)

// ── Content config ────────────────────────────────────────────────────────
router.get('/config',                          listConfigs)
router.get('/config/:key',                     getConfig)
router.post('/config/:key/items',              addConfigItem)
router.delete('/config/:key/items',            removeConfigItem)

export default router
