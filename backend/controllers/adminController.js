import Video from '../models/Video.js'
import Channel from '../models/Channel.js'
import { detailCache, searchCache } from '../utils/cache.js'

/* ═══════════════════════════════════════════════════
   GET /api/admin/videos/pending
   Lists videos with status 'pending' awaiting review.
   ═══════════════════════════════════════════════════ */
export const listPending = async (req, res) => {
  try {
    const page  = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(50, Number(req.query.limit) || 20)
    const skip  = (page - 1) * limit

    const [videos, total] = await Promise.all([
      Video.find({ status: 'pending' })
        .sort({ reportCount: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('reportedBy', 'firstName lastName email')
        .lean(),
      Video.countDocuments({ status: 'pending' }),
    ])

    return res.json({ success: true, videos, total, page, pages: Math.ceil(total / limit) })
  } catch (err) {
    console.error('listPending error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load pending videos.' })
  }
}

/* ═══════════════════════════════════════════════════
   PATCH /api/admin/videos/:youtubeId/moderate
   Body: { status: 'approved' | 'rejected', reason?: string }
   ═══════════════════════════════════════════════════ */
export const moderateVideo = async (req, res) => {
  const { youtubeId } = req.params
  const { status, reason = '' } = req.body

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: 'status must be "approved" or "rejected".' })
  }

  try {
    const video = await Video.findOne({ youtubeId })
    if (!video) {
      return res.status(404).json({ success: false, message: 'Video not found in moderation queue.' })
    }

    video.status          = status
    video.rejectionReason = status === 'rejected' ? reason : ''
    video.reviewedBy      = req.user._id
    video.reviewedAt      = new Date()
    await video.save()

    // Bust caches for this video and all search results (rejected changes visibility)
    detailCache.delete(youtubeId)
    searchCache.clear()

    return res.json({ success: true, message: `Video ${status}.`, video })
  } catch (err) {
    console.error('moderateVideo error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to update video status.' })
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/admin/channels
   Lists all tracked channels.
   ═══════════════════════════════════════════════════ */
export const listChannels = async (_req, res) => {
  try {
    const channels = await Channel.find().sort({ channelName: 1 }).lean()
    return res.json({ success: true, channels })
  } catch (err) {
    console.error('listChannels error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load channels.' })
  }
}

/* ═══════════════════════════════════════════════════
   PATCH /api/admin/channels/:channelId/toggle
   Toggles isApproved for a channel.
   ═══════════════════════════════════════════════════ */
export const toggleChannel = async (req, res) => {
  const { channelId } = req.params
  try {
    const channel = await Channel.findOne({ channelId })
    if (!channel) {
      return res.status(404).json({ success: false, message: 'Channel not found.' })
    }
    channel.isApproved = !channel.isApproved
    await channel.save()
    searchCache.clear()
    return res.json({ success: true, channel, message: `Channel ${channel.isApproved ? 'approved' : 'blocked'}.` })
  } catch (err) {
    console.error('toggleChannel error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to update channel.' })
  }
}
