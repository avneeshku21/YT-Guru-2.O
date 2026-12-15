import { searchVideos, getVideoDetails, filterVideos, invalidateFilterCache, searchChannel, getChannelVideos } from '../services/youtube/youtubeService.js'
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

/** Load shared moderation data needed by all search routes. */
async function getModerationSets() {
  const [approvedChannels, rejectedVideos] = await Promise.all([
    Channel.find({ isApproved: true }).select('channelId').lean(),
    Video.find({ status: 'rejected' }).select('youtubeId').lean(),
  ])
  return {
    approvedChannelIds: new Set(approvedChannels.map((c) => c.channelId)),
    rejectedIds:        new Set(rejectedVideos.map((v) => v.youtubeId)),
  }
}

/**
 * Queue uncertain videos for admin moderation (status = "pending").
 * Uses upsert to avoid duplicates from multiple searches.
 * Fire-and-forget – never blocks response.
 */
async function queueUncertainVideos(videos) {
  if (!videos.length) return
  const ops = videos.map((v) => ({
    updateOne: {
      filter: { youtubeId: v.youtubeId },
      update: {
        $setOnInsert: {
          youtubeId:    v.youtubeId,
          title:        v.title,
          description:  v.description || '',
          thumbnail:    v.thumbnail || '',
          channelId:    v.channelId,
          channelName:  v.channelName,
          duration:     v.duration || '',
          rawDuration:  v.rawDuration || '',
          publishedAt:  v.publishedAt || null,
          viewCount:    v.viewCount || 0,
          likeCount:    v.likeCount || 0,
          tags:         v.tags || [],
          status:       'pending',   // awaiting admin review
        },
      },
      upsert: true,
    },
  }))
  try {
    await Video.bulkWrite(ops, { ordered: false })
  } catch (err) {
    console.error('queueUncertainVideos error (non-fatal):', err.message)
  }
}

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

/* ── GET /api/videos/search?category=slug&topic=slug&pageToken= ───────────
   Restricted browse: both category and topic required.
   The YouTube query comes from topic.searchQuery (never raw user input).
 ────────────────────────────────────────────────────────────────────────── */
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
    const { approvedChannelIds, rejectedIds } = await getModerationSets()
    const { passed, uncertain } = await filterVideos(ytResult.videos, { approvedChannelIds, rejectedIds })
    queueUncertainVideos(uncertain)

    const payload = {
      videos:        passed,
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

/* ── GET /api/videos/text-search?q=&category=&duration=&pageToken= ──────────
   Free-text search by keyword, video title, or channel name.
   Supports:
     • Keyword search:  "Python tutorial", "React hooks"
     • Channel handle:  "@chaiaurcode", "@nesoacademy"
     • Channel name:    "Chai aur Code", "Apna College"
   API key stays server-side. All results filtered for educational relevance.
 ────────────────────────────────────────────────────────────────────────── */

// ── Terms that block clearly non-educational searches ─────────────────────
// IMPORTANT: Use specific multi-word phrases only. Single common words like
// "song", "movie", "entertainment" would block valid educational queries such
// as "movie recommendation algorithm" or "entertainment technology course".
const BLOCKED_SEARCH_TERMS = [
  'music video', 'official music', 'official song', 'full song',
  'full movie', 'movie trailer', 'web series watch',
  'comedy prank', 'daily vlog', 'travel vlog', 'live gaming stream',
  'mukbang video', 'asmr channel',
  'celebrity gossip', 'celebrity interview',
  'reaction video', 'roast video', 'dance video', 'dance challenge',
  'viral challenge', 'meme compilation',
]

// ── EDU signals used to bias keyword search queries ───────────────────────
// If none of these appear in the query, we append " tutorial" so YouTube
// returns more educational-flavoured results.
const EDU_SIGNALS = [
  // Explicit learning terms
  'tutorial', 'course', 'lecture', 'learn', 'study', 'lesson', 'class',
  'explained', 'beginner', 'advanced', 'masterclass', 'bootcamp',
  // Programming languages & topics
  'programming', 'coding', 'code', 'development',
  'python', 'javascript', 'java', 'react', 'node', 'sql', 'html', 'css',
  'mern', 'mean', 'django', 'flask', 'docker', 'kubernetes',
  'typescript', 'kotlin', 'golang', 'leetcode', 'dsa', 'data structure',
  'algorithm', 'recursion', 'sorting', 'binary search',
  // Web / tech
  'web development', 'full stack', 'backend', 'frontend', 'api', 'rest api',
  'cloud', 'devops', 'microservice', 'design pattern',
  // Academic
  'computer science', 'mathematics', 'science', 'physics', 'engineering',
  'gate', 'exam', 'placement', 'interview', 'college',
  // Data & AI
  'data science', 'machine learning', 'deep learning', 'artificial intelligence', 'nlp',
  // Build/create
  'build', 'create', 'project', 'implement',
  // Channel name signals (so "@chaiaurcode" and "Chai aur Code" keep their query intact)
  'codewithharry', 'apna college', 'chai aur code', 'neso academy',
  'gate smashers', 'love babbar', 'striver', 'hitesh choudhary',
]

/** Returns true if the query looks like a @handle or channel name. */
function detectChannelQuery(q) {
  if (q.startsWith('@')) return { isChannel: true, handle: q }
  return { isChannel: false }
}

export const textSearch = async (req, res) => {
  try {
    const rawQuery  = (req.query.q        || '').trim()
    const catSlug   = (req.query.category || '').trim()
    const duration  = (['short','medium','long'].includes(req.query.duration)) ? req.query.duration : undefined
    const pageToken = (req.query.pageToken || '').trim()
    // sortBy maps to YouTube's `order` parameter (same values as EduTrack)
    const sortBy    = (['relevance','date','viewCount','rating'].includes(req.query.sortBy))
                      ? req.query.sortBy : 'relevance'

    if (!rawQuery || rawQuery.length < 2)
      return res.status(400).json({ success: false, message: 'Search query must be at least 2 characters.' })
    if (rawQuery.length > 100)
      return res.status(400).json({ success: false, message: 'Search query must be 100 characters or less.' })

    // Sanitize – preserve @ for handle detection
    const sanitized = rawQuery
      .replace(/<[^>]*>/g, '')
      .replace(/[<>"'`]/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    // Block clearly non-educational searches (whole-phrase match, not partial)
    const lowerQ = sanitized.toLowerCase()
    const hasBlockedTerm = BLOCKED_SEARCH_TERMS.some((t) => lowerQ.includes(t.toLowerCase()))
    if (hasBlockedTerm) {
      return res.status(400).json({
        success: false,
        message: 'YT-Gurukul is an educational platform. Please search for learning topics, courses, or tutors.',
      })
    }

    const { approvedChannelIds, rejectedIds } = await getModerationSets()

    // ── Channel handle / name route ────────────────────────────────────────
    const { isChannel } = detectChannelQuery(sanitized)

    if (isChannel) {
      // 1. Find the channel on YouTube
      const channelCacheKey = `ch-search:${sanitized}`
      let channelInfo = searchCache.get(channelCacheKey)

      if (!channelInfo) {
        channelInfo = await searchChannel(sanitized)
        if (channelInfo) searchCache.set(channelCacheKey, channelInfo)
      }

      if (!channelInfo) {
        return res.json({ success: true, videos: [], nextPageToken: null, totalResults: 0, query: sanitized })
      }

      // 2. Fetch channel's uploads
      const vidCacheKey = `ch-videos:${channelInfo.channelId}:${pageToken}`
      const cached = searchCache.get(vidCacheKey)
      if (cached) return res.json({ success: true, ...cached, fromCache: true })

      const { videos: rawVideos, nextPageToken: nextToken } = await getChannelVideos(
        channelInfo.channelId,
        { maxResults: 12, pageToken }
      )

      // 3. Filter with lenient mode — channel context, show uncertain non-entertainment videos
      const { passed, uncertain } = await filterVideos(rawVideos, { approvedChannelIds, rejectedIds, lenient: true })
      queueUncertainVideos(uncertain)

      const payload = {
        videos:        passed,
        nextPageToken: nextToken,
        totalResults:  passed.length,
        query:         sanitized,
        channel:       { id: channelInfo.channelId, name: channelInfo.channelName },
      }
      // Don't cache empty results — allow retry to get fresh data
      if (passed.length > 0) searchCache.set(vidCacheKey, payload)
      return res.json({ success: true, ...payload, fromCache: false })
    }

    // ── Keyword / topic route ──────────────────────────────────────────────
    const hasEduSignal = EDU_SIGNALS.some((s) => lowerQ.includes(s))
    let finalQuery = hasEduSignal ? sanitized : `${sanitized} tutorial`

    // Narrow by category when provided
    if (catSlug) {
      const cat = await Category.findOne({ slug: catSlug, isActive: true }).select('name').lean()
      if (cat) finalQuery = `${finalQuery} ${cat.name}`
    }

    const cacheKey = `text:${sanitized}:${catSlug}:${duration || 'any'}:${sortBy}:${pageToken}`
    const cached   = searchCache.get(cacheKey)
    if (cached) return res.json({ success: true, ...cached, fromCache: true })

    // Fetch 20 results so enough survive filter attrition (same approach as EduTrack's 50-fetch)
    const ytResult = await searchVideos({ query: finalQuery, pageToken, maxResults: 20, videoDuration: duration, order: sortBy })
    // lenient: true — text search has explicit educational intent, show benign-uncertain too
    const { passed, uncertain } = await filterVideos(ytResult.videos, { approvedChannelIds, rejectedIds, lenient: true })
    queueUncertainVideos(uncertain)

    const payload = {
      videos:        passed,
      nextPageToken: ytResult.nextPageToken,
      totalResults:  ytResult.totalResults,
      query:         sanitized,
      sortBy,
    }
    // Don't cache empty results — allow retry to get fresh data from YouTube
    if (passed.length > 0) searchCache.set(cacheKey, payload)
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
