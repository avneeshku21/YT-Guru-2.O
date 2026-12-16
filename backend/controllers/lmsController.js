import Playlist from '../models/Playlist.js'
import Note     from '../models/Note.js'

/* ── Ownership check ─────────────────────────────────────────────── */
function owns(doc, userId) {
  return doc && doc.userId.equals(userId)
}

/* ═══════════════════════════════════════════════════════════════════
   GET /api/lms/playlists
   List all playlists for the logged-in student.
   ═══════════════════════════════════════════════════════════════════ */
export const listPlaylists = async (req, res) => {
  try {
    const playlists = await Playlist.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .lean()

    const result = playlists.map((p) => ({
      ...p,
      totalVideos:     p.videos.length,
      completedVideos: p.videos.filter((v) => v.isCompleted).length,
    }))

    return res.json({ success: true, playlists: result })
  } catch (err) {
    console.error('listPlaylists:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load playlists.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   POST /api/lms/playlists
   Create a new playlist.
   ═══════════════════════════════════════════════════════════════════ */
export const createPlaylist = async (req, res) => {
  const { name, description = '' } = req.body
  if (!name?.trim()) {
    return res.status(400).json({ success: false, message: 'Playlist name is required.' })
  }

  try {
    const playlist = await Playlist.create({
      userId:      req.user._id,
      name:        name.trim().slice(0, 100),
      description: description.trim().slice(0, 300),
    })
    return res.status(201).json({ success: true, playlist })
  } catch (err) {
    console.error('createPlaylist:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to create playlist.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   GET /api/lms/playlists/:id
   Get a single playlist.
   ═══════════════════════════════════════════════════════════════════ */
export const getPlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id).lean()
    if (!owns(playlist, req.user._id)) {
      return res.status(404).json({ success: false, message: 'Playlist not found.' })
    }
    return res.json({
      success: true,
      playlist: {
        ...playlist,
        totalVideos:     playlist.videos.length,
        completedVideos: playlist.videos.filter((v) => v.isCompleted).length,
      },
    })
  } catch (err) {
    console.error('getPlaylist:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load playlist.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   PUT /api/lms/playlists/:id
   Update playlist name / description.
   ═══════════════════════════════════════════════════════════════════ */
export const updatePlaylist = async (req, res) => {
  const { name, description } = req.body
  try {
    const playlist = await Playlist.findById(req.params.id)
    if (!owns(playlist, req.user._id)) {
      return res.status(404).json({ success: false, message: 'Playlist not found.' })
    }
    if (name?.trim())          playlist.name        = name.trim().slice(0, 100)
    if (description !== undefined) playlist.description = description.trim().slice(0, 300)
    await playlist.save()
    return res.json({ success: true, playlist })
  } catch (err) {
    console.error('updatePlaylist:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to update playlist.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   DELETE /api/lms/playlists/:id
   Delete a playlist.
   ═══════════════════════════════════════════════════════════════════ */
export const deletePlaylist = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
    if (!owns(playlist, req.user._id)) {
      return res.status(404).json({ success: false, message: 'Playlist not found.' })
    }
    await playlist.deleteOne()
    return res.json({ success: true, message: 'Playlist deleted.' })
  } catch (err) {
    console.error('deletePlaylist:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to delete playlist.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   POST /api/lms/playlists/:id/videos
   Add (enroll) a video into a playlist.
   ═══════════════════════════════════════════════════════════════════ */
export const addVideo = async (req, res) => {
  const {
    youtubeId, title = '', thumbnail = '', channelName = '', duration = '', targetDate = null,
  } = req.body

  if (!youtubeId?.trim()) {
    return res.status(400).json({ success: false, message: 'youtubeId is required.' })
  }

  try {
    const playlist = await Playlist.findById(req.params.id)
    if (!owns(playlist, req.user._id)) {
      return res.status(404).json({ success: false, message: 'Playlist not found.' })
    }

    if (playlist.videos.some((v) => v.youtubeId === youtubeId.trim())) {
      return res.status(409).json({ success: false, message: 'Video is already in this playlist.' })
    }

    playlist.videos.push({
      youtubeId:   youtubeId.trim(),
      title,
      thumbnail,
      channelName,
      duration,
      enrolledAt:  new Date(),
      targetDate:  targetDate ? new Date(targetDate) : null,
      order:       playlist.videos.length,
      isCompleted: false,
      completedAt: null,
    })
    await playlist.save()
    return res.status(201).json({ success: true, message: 'Video enrolled successfully.', playlist })
  } catch (err) {
    console.error('addVideo:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to enroll video.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   DELETE /api/lms/playlists/:id/videos/:youtubeId
   Remove a video from a playlist.
   ═══════════════════════════════════════════════════════════════════ */
export const removeVideo = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
    if (!owns(playlist, req.user._id)) {
      return res.status(404).json({ success: false, message: 'Playlist not found.' })
    }

    const before = playlist.videos.length
    playlist.videos = playlist.videos.filter((v) => v.youtubeId !== req.params.youtubeId)
    if (playlist.videos.length === before) {
      return res.status(404).json({ success: false, message: 'Video not found in playlist.' })
    }
    // Re-index remaining videos
    playlist.videos.forEach((v, i) => { v.order = i })
    await playlist.save()
    return res.json({ success: true, message: 'Video removed.', playlist })
  } catch (err) {
    console.error('removeVideo:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to remove video.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   PUT /api/lms/playlists/:id/videos/reorder
   Reorder videos.  Body: { orderedIds: ['ytId1', 'ytId2', …] }
   ═══════════════════════════════════════════════════════════════════ */
export const reorderVideos = async (req, res) => {
  const { orderedIds } = req.body
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ success: false, message: 'orderedIds must be an array.' })
  }

  try {
    const playlist = await Playlist.findById(req.params.id)
    if (!owns(playlist, req.user._id)) {
      return res.status(404).json({ success: false, message: 'Playlist not found.' })
    }

    const videoMap  = new Map(playlist.videos.map((v) => [v.youtubeId, v]))
    const reordered = []
    for (const id of orderedIds) {
      const v = videoMap.get(id)
      if (v) reordered.push(v)
    }
    // Append any video not referenced in orderedIds
    for (const v of playlist.videos) {
      if (!orderedIds.includes(v.youtubeId)) reordered.push(v)
    }
    reordered.forEach((v, i) => { v.order = i })
    playlist.videos = reordered
    await playlist.save()
    return res.json({ success: true, playlist })
  } catch (err) {
    console.error('reorderVideos:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to reorder videos.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   PUT /api/lms/playlists/:id/videos/:youtubeId/complete
   Toggle video completion status inside a playlist.
   ═══════════════════════════════════════════════════════════════════ */
export const toggleVideoComplete = async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
    if (!owns(playlist, req.user._id)) {
      return res.status(404).json({ success: false, message: 'Playlist not found.' })
    }

    const video = playlist.videos.find((v) => v.youtubeId === req.params.youtubeId)
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not in this playlist.' })
    }

    video.isCompleted = !video.isCompleted
    video.completedAt = video.isCompleted ? new Date() : null
    await playlist.save()
    return res.json({ success: true, isCompleted: video.isCompleted, playlist })
  } catch (err) {
    console.error('toggleVideoComplete:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to update completion.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   GET /api/lms/notes/:youtubeId
   Return the student's note for a video (or null if none).
   ═══════════════════════════════════════════════════════════════════ */
export const getNote = async (req, res) => {
  try {
    const note = await Note.findOne({
      userId:    req.user._id,
      youtubeId: req.params.youtubeId,
    }).lean()
    return res.json({ success: true, note: note || null })
  } catch (err) {
    console.error('getNote:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load note.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   PUT /api/lms/notes/:youtubeId
   Upsert (create or update) the note for a video.
   ═══════════════════════════════════════════════════════════════════ */
export const saveNote = async (req, res) => {
  const { content = '', videoTitle = '' } = req.body
  try {
    const note = await Note.findOneAndUpdate(
      { userId: req.user._id, youtubeId: req.params.youtubeId },
      { content, videoTitle },
      { upsert: true, new: true, runValidators: true }
    )
    return res.json({ success: true, note })
  } catch (err) {
    console.error('saveNote:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to save note.' })
  }
}

/* ═══════════════════════════════════════════════════════════════════
   GET /api/lms/dashboard
   Aggregated LMS summary for the student dashboard.
   ═══════════════════════════════════════════════════════════════════ */
export const getDashboard = async (req, res) => {
  try {
    const [playlists, recentNotes] = await Promise.all([
      Playlist.find({ userId: req.user._id }).lean(),
      Note.find({ userId: req.user._id, content: { $ne: '' } })
        .sort({ updatedAt: -1 })
        .limit(3)
        .select('youtubeId videoTitle updatedAt')
        .lean(),
    ])

    let totalVideos     = 0
    let completedVideos = 0
    const currentlyLearning = []
    const upcomingDeadlines = []
    const now      = new Date()
    const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    for (const p of playlists) {
      for (const v of p.videos) {
        totalVideos++
        if (v.isCompleted) {
          completedVideos++
        } else {
          if (currentlyLearning.length < 6) {
            currentlyLearning.push({
              youtubeId:    v.youtubeId,
              title:        v.title,
              thumbnail:    v.thumbnail,
              channelName:  v.channelName,
              duration:     v.duration,
              playlistId:   p._id,
              playlistName: p.name,
              targetDate:   v.targetDate,
              enrolledAt:   v.enrolledAt,
            })
          }
          if (v.targetDate && v.targetDate >= now && v.targetDate <= sevenDaysLater) {
            upcomingDeadlines.push({
              youtubeId:    v.youtubeId,
              title:        v.title,
              thumbnail:    v.thumbnail,
              playlistId:   p._id,
              playlistName: p.name,
              targetDate:   v.targetDate,
              daysLeft:     Math.ceil((v.targetDate - now) / (24 * 60 * 60 * 1000)),
            })
          }
        }
      }
    }

    upcomingDeadlines.sort((a, b) => a.daysLeft - b.daysLeft)

    return res.json({
      success: true,
      dashboard: {
        totalPlaylists:    playlists.length,
        totalVideos,
        completedVideos,
        currentlyLearning: currentlyLearning.slice(0, 5),
        upcomingDeadlines: upcomingDeadlines.slice(0, 5),
        recentNotes,
      },
    })
  } catch (err) {
    console.error('getDashboard:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load LMS dashboard.' })
  }
}
