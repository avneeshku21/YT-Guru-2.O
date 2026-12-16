import { Router } from 'express'
import protect from '../middleware/authMiddleware.js'
import {
  listPlaylists, createPlaylist, getPlaylist, updatePlaylist, deletePlaylist,
  addVideo, removeVideo, reorderVideos, toggleVideoComplete,
  getNote, saveNote,
  getDashboard,
} from '../controllers/lmsController.js'

const router = Router()
router.use(protect)

// ── Dashboard summary ───────────────────────────────────────────────
router.get('/dashboard', getDashboard)

// ── Playlists ───────────────────────────────────────────────────────
router.get('/playlists',      listPlaylists)
router.post('/playlists',     createPlaylist)
router.get('/playlists/:id',  getPlaylist)
router.put('/playlists/:id',  updatePlaylist)
router.delete('/playlists/:id', deletePlaylist)

// ── Playlist video management ───────────────────────────────────────
router.post('/playlists/:id/videos',                           addVideo)
router.put('/playlists/:id/videos/reorder',                    reorderVideos)
router.delete('/playlists/:id/videos/:youtubeId',              removeVideo)
router.put('/playlists/:id/videos/:youtubeId/complete',        toggleVideoComplete)

// ── Notes ───────────────────────────────────────────────────────────
router.get('/notes/:youtubeId', getNote)
router.put('/notes/:youtubeId', saveNote)

export default router
