import { searchVideos, getVideoDetails, filterVideos, invalidateFilterCache } from '../services/youtube/youtubeService.js'
import { searchCache, detailCache } from '../utils/cache.js'
import Video from '../models/Video.js'
import Channel from '../models/Channel.js'
import Category from '../models/Category.js'

// ── Error helpers ─────────────────────────────────────────────────────────
const handleYtError = (res, err) => {
  if (err.code === 'NO_KEY')        return res.status(503).json({ success: false, message: 'Video search is not configured. Please contact admin.' })
  if (err.code === 'QUOTA_EXCEEDED') return res.status(503).json({ success: false, message: 'Daily video quota has been reached. Please try again tomorrow.' })
  console.error('YouTube API error:', err.message)
  return res.status(502).json({ success: false, message: 'Could not reach YouTube. Please try again shortly.' })
}

/* ═══════════════════════════════════════════════════
   GET /api/videos/categories
   ═══════════════════════════════════════════════════ */
export const getCategories = async (_req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1 })
      .select('name slug icon sortOrder topics')
      .lean()
    // Strip inactive topics
    const result = categories.map((c) => ({
      ...c,
      topics: (c.topics || []).filter((t) => t.isActive !== false),
    }))
    return res.json({ success: true, categories: result })
  } catch (err) {
    console.error('getCategories error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load categories.' })
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/videos/topics?category=slug
   Returns all active topics for a given category.
   ═══════════════════════════════════════════════════ */
export const getTopics = async (req, res) => {
  const catSlug = (req.query.category || '').trim()
  if (!catSlug) return res.status(400).json({ success: false, message: 'category query param is required.' })

  try {
    const cat = await Category.findOne({ slug: catSlug, isActive: true }).lean()
    if (!cat) return res.status(404).json({ success: false, message: 'Category not found.' })

    const topics = (cat.topics || []).filter((t) => t.isActive !== false)
    return res.json({ success: true, topics })
  } catch (err) {
    console.error('getTopics error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load topics.' })
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/videos/search?category=slug&topic=slug&pageToken=
   RESTRICTED search – both category and topic are required.
   The YouTube query is taken from topic.searchQuery (never raw user text).
   ═══════════════════════════════════════════════════ */
export const search = async (req, res) => {
  try {
    const catSlug   = (req.query.category  || '').trim()
    const topicSlug = (req.query.topic     || '').trim()
    const pageToken = (req.query.pageToken || '').trim()

    // ── Layer 1: Category validation ──────────────────────────────────
    if (!catSlug) {
      return res.status(400).json({ success: false, message: 'Please select an educational category to search.' })
    }
    const category = await Category.findOne({ slug: catSlug, isActive: true }).lean()
    if (!category) {
      return res.status(400).json({ success: false, message: 'Invalid or inactive category.' })
    }

    // ── Layer 2: Topic/query validation ───────────────────────────────
    const topics = (category.topics || []).filter((t) => t.isActive !== false)
    if (!topicSlug) {
      return res.status(400).json({ success: false, message: 'Please select a topic within the category.' })
    }
    const topic = topics.find((t) => t.slug === topicSlug)
    if (!topic) {
      return res.status(400).json({ success: false, message: 'Invalid topic for this category. Use only approved topics.' })
    }

    // The search query is ALWAYS from the predefined topic.searchQuery
    const finalQuery = topic.searchQuery

    // ── Cache check ───────────────────────────────────────────────────
    const cacheKey = `search:${catSlug}:${topicSlug}:${pageToken}`
    const cached = searchCache.get(cacheKey)
    if (cached) return res.json({ success: true, ...cached, fromCache: true })

    // ── Call YouTube (Layer 2 search query already validated) ─────────
    const ytResult = await searchVideos({ query: finalQuery, pageToken, maxResults: 12 })

    // ── Load moderation data (Layers 5 & 6) ──────────────────────────
    const [approvedChannels, rejectedVideos] = await Promise.all([
      Channel.find({ isApproved: true }).select('channelId').lean(),
      Video.find({ status: 'rejected' }).select('youtubeId').lean(),
    ])
    const approvedChannelIds = new Set(approvedChannels.map((c) => c.channelId))
    const rejectedIds        = new Set(rejectedVideos.map((v) => v.youtubeId))

    // ── Layers 3, 4, 5, 6 filtering ──────────────────────────────────
    const filtered = await filterVideos(ytResult.videos, { approvedChannelIds, rejectedIds })

    const payload = {
      videos:        filtered,
      nextPageToken: ytResult.nextPageToken,
      totalResults:  ytResult.totalResults,
      category:      { name: category.name, slug: category.slug },
      topic:         { name: topic.name, slug: topic.slug },
    }
    searchCache.set(cacheKey, payload)

    return res.json({ success: true, ...payload, fromCache: false })
  } catch (err) {
    return handleYtError(res, err)
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/videos/:youtubeId
   ═══════════════════════════════════════════════════ */
export const getVideo = async (req, res) => {
  const { youtubeId } = req.params
  try {
    const dbVideo = await Video.findOne({ youtubeId }).lean()
    if (dbVideo?.status === 'rejected') {
      return res.status(404).json({ success: false, message: 'This video is not available.' })
    }

    const cached = detailCache.get(youtubeId)
    if (cached) return res.json({ success: true, video: cached, fromCache: true })

    const video = await getVideoDetails(youtubeId)
    if (!video) return res.status(404).json({ success: false, message: 'Video not found.' })

    const channel  = await Channel.findOne({ channelId: video.channelId, isApproved: true }).lean()
    const enriched = { ...video, isApprovedChannel: !!channel }

    detailCache.set(youtubeId, enriched)
    return res.json({ success: true, video: enriched, fromCache: false })
  } catch (err) {
    return handleYtError(res, err)
  }
}

/* ═══════════════════════════════════════════════════
   POST /api/videos/:youtubeId/report
   ═══════════════════════════════════════════════════ */
export const reportVideo = async (req, res) => {
  const { youtubeId } = req.params
  const { reason = '' } = req.body
  const userId = req.user._id

  try {
    let video = await Video.findOne({ youtubeId })

    if (video) {
      if (video.reportedBy.map(String).includes(String(userId))) {
        return res.status(409).json({ success: false, message: 'You have already reported this video.' })
      }
      if (video.status === 'rejected') {
        return res.status(400).json({ success: false, message: 'This video has already been reviewed.' })
      }
      video.reportCount++
      video.reportedBy.push(userId)
      video.status = 'pending'
      await video.save()
    } else {
      const ytVideo = await getVideoDetails(youtubeId)
      if (!ytVideo) return res.status(404).json({ success: false, message: 'Video not found.' })
      video = await Video.create({ ...ytVideo, status: 'pending', reportCount: 1, reportedBy: [userId] })
    }

    detailCache.delete(youtubeId)
    return res.status(200).json({ success: true, message: 'Report submitted. Our team will review it.' })
  } catch (err) {
    console.error('reportVideo error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to submit report.' })
  }
}

export { invalidateFilterCache }
