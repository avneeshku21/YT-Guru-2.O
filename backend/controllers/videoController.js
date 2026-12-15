import { searchVideos, getVideoDetails, filterVideos, invalidateFilterCache } from '../services/youtube/youtubeService.js'
import { searchCache, detailCache } from '../utils/cache.js'
import Video from '../models/Video.js'
import Channel from '../models/Channel.js'
import Category from '../models/Category.js'

const handleYtError = (res, err) => {
  if (err.code === 'NO_KEY')         return res.status(503).json({ success: false, message: 'Video search is not configured. Please contact admin.' })
  if (err.code === 'QUOTA_EXCEEDED') return res.status(503).json({ success: false, message: 'Daily video quota has been reached. Please try again tomorrow.' })
  console.error('YouTube API error:', err.message)
  return res.status(502).json({ success: false, message: 'Could not reach YouTube. Please try again shortly.' })
}

const EDU_SIGNALS = [
  'tutorial','course','explained','lecture','learn','how to','programming',
  'science','study','lesson','guide','introduction','beginner','advanced',
]

/* ── GET /api/videos/categories ───────────────────────────────────────── */
export const getCategories = async (_req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ sortOrder: 1 })
      .select('name slug icon sortOrder topics')
      .lean()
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

/* ── GET /api/videos/topics?category=slug ─────────────────────────────── */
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

/* ── GET /api/videos/search?category=&topic=&pageToken= ───────────────── */
export const search = async (req, res) => {
  try {
    const catSlug   = (req.query.category  || '').trim()
    const topicSlug = (req.query.topic     || '').trim()
    const pageToken = (req.query.pageToken || '').trim()

    if (!catSlug) return res.status(400).json({ success: false, message: 'Please select an educational category to search.' })
    const category = await Category.findOne({ slug: catSlug, isActive: true }).lean()
    if (!category) return res.status(400).json({ success: false, message: 'Invalid or inactive category.' })

    const topics = (category.topics || []).filter((t) => t.isActive !== false)
    if (!topicSlug) return res.status(400).json({ success: false, message: 'Please select a topic within the category.' })
    const topic = topics.find((t) => t.slug === topicSlug)
    if (!topic) return res.status(400).json({ success: false, message: 'Invalid topic for this category. Use only approved topics.' })

    const finalQuery = topic.searchQuery
    const cacheKey   = `search:${catSlug}:${topicSlug}:${pageToken}`
    const cached     = searchCache.get(cacheKey)
    if (cached) return res.json({ success: true, ...cached, fromCache: true })

    const ytResult = await searchVideos({ query: finalQuery, pageToken, maxResults: 12 })
    const [approvedChannels, rejectedVideos] = await Promise.all([
      Channel.find({ isApproved: true }).select('channelId').lean(),
      Video.find({ status: 'rejected' }).select('youtubeId').lean(),
    ])
    const approvedChannelIds = new Set(approvedChannels.map((c) => c.channelId))
    const rejectedIds        = new Set(rejectedVideos.map((v) => v.youtubeId))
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

/* ── GET /api/videos/text-search?q=&category=&duration=&pageToken= ───────
   Free-text search by video title, keywords, or channel name.
   - q         required, 2–100 chars, server-side sanitized
   - category  optional slug – narrows results by category name
   - duration  optional: short | medium | long
   - pageToken optional – YouTube pagination token
   Always applies full 7-layer content filter.
   Only non-rejected videos from (optionally) approved channels are returned.
 ──────────────────────────────────────────────────────────────────────── */
export const textSearch = async (req, res) => {
  try {
    const rawQuery  = (req.query.q        || '').trim()
    const catSlug   = (req.query.category || '').trim()
    const duration  = (['short','medium','long'].includes(req.query.duration)) ? req.query.duration : undefined
    const pageToken = (req.query.pageToken || '').trim()

    if (!rawQuery || rawQuery.length < 2)
      return res.status(400).json({ success: false, message: 'Search query must be at least 2 characters.' })
    if (rawQuery.length > 100)
      return res.status(400).json({ success: false, message: 'Search query must be 100 characters or less.' })

    const sanitized = rawQuery
      .replace(/<[^>]*>/g, '')
      .replace(/[<>"'`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    const hasEduSignal = EDU_SIGNALS.some((s) => sanitized.toLowerCase().includes(s))
    let finalQuery = hasEduSignal ? sanitized : `${sanitized} tutorial`

    if (catSlug) {
      const cat = await Category.findOne({ slug: catSlug, isActive: true }).select('name').lean()
      if (cat) finalQuery = `${finalQuery} ${cat.name}`
    }

    const cacheKey = `text:${sanitized}:${catSlug}:${duration || 'any'}:${pageToken}`
    const cached   = searchCache.get(cacheKey)
    if (cached) return res.json({ success: true, ...cached, fromCache: true })

    const ytResult = await searchVideos({ query: finalQuery, pageToken, maxResults: 12, videoDuration: duration })

    const [approvedChannels, rejectedVideos] = await Promise.all([
      Channel.find({ isApproved: true }).select('channelId').lean(),
      Video.find({ status: 'rejected' }).select('youtubeId').lean(),
    ])
    const approvedChannelIds = new Set(approvedChannels.map((c) => c.channelId))
    const rejectedIds        = new Set(rejectedVideos.map((v) => v.youtubeId))

    const filtered = await filterVideos(ytResult.videos, { approvedChannelIds, rejectedIds })
    const payload  = {
      videos:        filtered,
      nextPageToken: ytResult.nextPageToken,
      totalResults:  ytResult.totalResults,
      query:         sanitized,
    }
    searchCache.set(cacheKey, payload)
    return res.json({ success: true, ...payload, fromCache: false })
  } catch (err) {
    return handleYtError(res, err)
  }
}

/* ── GET /api/videos/:youtubeId ───────────────────────────────────────── */
export const getVideo = async (req, res) => {
  const { youtubeId } = req.params
  try {
    const dbVideo = await Video.findOne({ youtubeId }).lean()
    if (dbVideo?.status === 'rejected')
      return res.status(404).json({ success: false, message: 'This video is not available.' })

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

/* ── POST /api/videos/:youtubeId/report ──────────────────────────────── */
export const reportVideo = async (req, res) => {
  const { youtubeId } = req.params
  const { reason = '' } = req.body
  const userId = req.user._id
  try {
    let video = await Video.findOne({ youtubeId })
    if (video) {
      if (video.reportedBy.map(String).includes(String(userId)))
        return res.status(409).json({ success: false, message: 'You have already reported this video.' })
      if (video.status === 'rejected')
        return res.status(400).json({ success: false, message: 'This video has already been reviewed.' })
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
