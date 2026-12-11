import { searchVideos, getVideoDetails, isEducational } from '../services/youtube/youtubeService.js'
import { searchCache, detailCache } from '../utils/cache.js'
import Video from '../models/Video.js'
import Channel from '../models/Channel.js'
import Category from '../models/Category.js'

// ── Error response helpers ────────────────────────────────────────────────
const handleYtError = (res, err) => {
  if (err.code === 'NO_KEY') {
    return res.status(503).json({ success: false, message: 'Video search is not configured. Please contact admin.' })
  }
  if (err.code === 'QUOTA_EXCEEDED') {
    return res.status(503).json({ success: false, message: 'Daily video quota has been reached. Please try again tomorrow.' })
  }
  console.error('YouTube API error:', err.message)
  return res.status(502).json({ success: false, message: 'Could not reach YouTube. Please try again shortly.' })
}

/* ═══════════════════════════════════════════════════
   GET /api/videos/categories
   ═══════════════════════════════════════════════════ */
export const getCategories = async (_req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1 }).select('-__v')
    return res.json({ success: true, categories })
  } catch (err) {
    console.error('getCategories error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load categories.' })
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/videos/search?q=...&category=...&pageToken=...
   Searches YouTube, filters educational content, excludes rejected videos.
   ═══════════════════════════════════════════════════ */
export const search = async (req, res) => {
  try {
    const q         = (req.query.q || '').trim()
    const catSlug   = (req.query.category || '').trim()
    const pageToken = (req.query.pageToken || '').trim()

    // Build the final query string
    let finalQuery = q
    if (catSlug) {
      const cat = await Category.findOne({ slug: catSlug, isActive: true })
      if (cat?.youtubeKeywords?.length) {
        // Append one representative keyword to sharpen category relevance
        finalQuery = q ? `${q} ${cat.youtubeKeywords[0]}` : cat.youtubeKeywords[0]
      }
    }
    if (!finalQuery) finalQuery = 'programming tutorial'

    // Check cache
    const cacheKey = `search:${finalQuery}:${pageToken}`
    const cached = searchCache.get(cacheKey)
    if (cached) {
      return res.json({ success: true, ...cached, fromCache: true })
    }

    // Call YouTube
    const ytResult = await searchVideos({ query: finalQuery, pageToken, maxResults: 12 })

    // Load approved channel IDs and rejected video IDs from DB in parallel
    const [approvedChannels, rejectedVideos] = await Promise.all([
      Channel.find({ isApproved: true }).select('channelId').lean(),
      Video.find({ status: 'rejected' }).select('youtubeId').lean(),
    ])

    const approvedIds = new Set(approvedChannels.map((c) => c.channelId))
    const rejectedIds = new Set(rejectedVideos.map((v) => v.youtubeId))

    // Filter: exclude rejected; keep educational
    const videos = ytResult.videos
      .filter((v) => !rejectedIds.has(v.youtubeId))
      .filter((v) =>
        approvedIds.has(v.channelId) ||
        isEducational(v.title, v.description, approvedIds)
      )
      .map((v) => ({
        ...v,
        isApprovedChannel: approvedIds.has(v.channelId),
      }))

    const payload = { videos, nextPageToken: ytResult.nextPageToken, totalResults: ytResult.totalResults }
    searchCache.set(cacheKey, payload)

    return res.json({ success: true, ...payload, fromCache: false })
  } catch (err) {
    return handleYtError(res, err)
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/videos/:youtubeId
   Returns details for a single video.
   ═══════════════════════════════════════════════════ */
export const getVideo = async (req, res) => {
  const { youtubeId } = req.params

  try {
    // Check if rejected
    const dbVideo = await Video.findOne({ youtubeId }).lean()
    if (dbVideo?.status === 'rejected') {
      return res.status(404).json({ success: false, message: 'This video is not available.' })
    }

    // Check detail cache
    const cached = detailCache.get(youtubeId)
    if (cached) return res.json({ success: true, video: cached, fromCache: true })

    // Fetch from YouTube
    const video = await getVideoDetails(youtubeId)
    if (!video) return res.status(404).json({ success: false, message: 'Video not found.' })

    // Check if from approved channel
    const channel = await Channel.findOne({ channelId: video.channelId, isApproved: true }).lean()
    const enriched = { ...video, isApprovedChannel: !!channel }

    detailCache.set(youtubeId, enriched)
    return res.json({ success: true, video: enriched, fromCache: false })
  } catch (err) {
    return handleYtError(res, err)
  }
}

/* ═══════════════════════════════════════════════════
   POST /api/videos/:youtubeId/report
   Students report inappropriate or irrelevant videos.
   ═══════════════════════════════════════════════════ */
export const reportVideo = async (req, res) => {
  const { youtubeId } = req.params
  const { reason = '' } = req.body
  const userId = req.user._id

  try {
    // Check if already reported by this user
    let video = await Video.findOne({ youtubeId })

    if (video) {
      if (video.reportedBy.includes(userId)) {
        return res.status(409).json({ success: false, message: 'You have already reported this video.' })
      }
      if (video.status === 'rejected') {
        return res.status(400).json({ success: false, message: 'This video has already been reviewed.' })
      }
      video.reportCount += 1
      video.reportedBy.push(userId)
      video.status = 'pending'
      await video.save()
    } else {
      // Fetch metadata from YouTube so we can store it
      const ytVideo = await getVideoDetails(youtubeId)
      if (!ytVideo) {
        return res.status(404).json({ success: false, message: 'Video not found.' })
      }
      video = await Video.create({
        ...ytVideo,
        status:      'pending',
        reportCount: 1,
        reportedBy:  [userId],
      })
    }

    // Invalidate detail cache for this video
    detailCache.delete(youtubeId)

    return res.status(200).json({ success: true, message: 'Report submitted. Our team will review it.' })
  } catch (err) {
    console.error('reportVideo error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to submit report.' })
  }
}
