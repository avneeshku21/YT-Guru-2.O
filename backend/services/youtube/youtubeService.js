/**
 * YouTube Data API v3 service.
 *
 * All calls go through this module so the API key is never exposed
 * to the React frontend. The key is read from process.env.YOUTUBE_API_KEY.
 *
 * Quota costs (10 000 units/day on free tier):
 *   search.list            → 100 units
 *   videos.list (per call) →   1 unit per video ID
 *
 * With 12 results per page: ~112 units per search (~89 searches/day).
 */

const BASE = 'https://www.googleapis.com/youtube/v3'

// ── Educational keyword filter ────────────────────────────────────────────
const EDU_KEYWORDS = [
  'tutorial', 'course', 'learn', 'lecture', 'lesson', 'study',
  'explained', 'explanation', 'introduction', 'intro', 'beginner',
  'advanced', 'programming', 'code', 'coding', 'development',
  'science', 'math', 'mathematics', 'physics', 'chemistry', 'biology',
  'engineering', 'computer', 'data', 'algorithm', 'machine learning',
  'artificial intelligence', 'web development', 'python', 'javascript',
  'java', 'react', 'node', 'database', 'sql', 'html', 'css',
  'full stack', 'backend', 'frontend', 'api', 'project',
  'how to', 'guide', 'bootcamp', 'workshop', 'practice', 'exercise',
]

export function isEducational(title = '', description = '', approvedChannelIds = new Set()) {
  const text = `${title} ${description}`.toLowerCase()
  return EDU_KEYWORDS.some((kw) => text.includes(kw))
}

// ── Duration helpers ──────────────────────────────────────────────────────
/**
 * Converts ISO 8601 duration "PT1H2M3S" to human-readable "1:02:03".
 */
export function formatDuration(iso = '') {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return '0:00'
  const h = Number(m[1] || 0)
  const min = Number(m[2] || 0)
  const sec = Number(m[3] || 0)
  if (h > 0) {
    return `${h}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }
  return `${min}:${String(sec).padStart(2, '0')}`
}

// ── Low-level fetch wrapper ───────────────────────────────────────────────
async function ytFetch(endpoint, params = {}) {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) throw Object.assign(new Error('YOUTUBE_API_KEY is not configured.'), { code: 'NO_KEY' })

  const url = new URL(`${BASE}/${endpoint}`)
  url.searchParams.set('key', key)
  Object.entries(params).forEach(([k, v]) => v !== undefined && url.searchParams.set(k, v))

  const res = await fetch(url.toString())
  const json = await res.json()

  if (!res.ok) {
    const reason = json?.error?.errors?.[0]?.reason || 'unknown'
    const message = json?.error?.message || `YouTube API error ${res.status}`
    const err = new Error(message)
    err.code = reason === 'quotaExceeded' ? 'QUOTA_EXCEEDED' : 'YT_ERROR'
    err.status = res.status
    throw err
  }

  return json
}

// ── Normalize a snippet + details item ───────────────────────────────────
function normalizeVideo(item) {
  const s   = item.snippet || {}
  const cd  = item.contentDetails || {}
  const st  = item.statistics || {}
  const id  = typeof item.id === 'string' ? item.id : item.id?.videoId

  return {
    youtubeId:   id,
    title:       s.title || '',
    description: (s.description || '').slice(0, 500),
    thumbnail:
      s.thumbnails?.maxres?.url ||
      s.thumbnails?.high?.url   ||
      s.thumbnails?.medium?.url ||
      s.thumbnails?.default?.url || '',
    channelId:    s.channelId || '',
    channelName:  s.channelTitle || '',
    rawDuration:  cd.duration || '',
    duration:     formatDuration(cd.duration || ''),
    publishedAt:  s.publishedAt || null,
    viewCount:    Number(st.viewCount || 0),
    likeCount:    Number(st.likeCount || 0),
    tags:         s.tags || [],
    youtubeCategoryId: s.categoryId || '',
  }
}

// ── Public API ────────────────────────────────────────────────────────────

/**
 * Search YouTube for educational videos.
 *
 * Returns:
 *   { videos: NormalizedVideo[], nextPageToken: string | null }
 */
export async function searchVideos({ query, pageToken = '', maxResults = 12 } = {}) {
  const q = query?.trim() || 'programming tutorial'

  // Step 1: get video IDs via search.list (100 units)
  const searchData = await ytFetch('search', {
    part:        'snippet',
    type:        'video',
    q,
    safeSearch:  'strict',
    relevanceLanguage: 'en',
    maxResults,
    pageToken:   pageToken || undefined,
  })

  const ids = (searchData.items || [])
    .map((i) => i.id?.videoId)
    .filter(Boolean)

  if (ids.length === 0) return { videos: [], nextPageToken: null }

  // Step 2: fetch duration + statistics via videos.list (~1 unit per ID)
  const detailData = await ytFetch('videos', {
    part: 'snippet,contentDetails,statistics',
    id:   ids.join(','),
  })

  const videos = (detailData.items || []).map(normalizeVideo)

  return {
    videos,
    nextPageToken: searchData.nextPageToken || null,
    totalResults:  searchData.pageInfo?.totalResults || 0,
  }
}

/**
 * Fetch full details for a single video.
 */
export async function getVideoDetails(videoId) {
  const data = await ytFetch('videos', {
    part: 'snippet,contentDetails,statistics',
    id:   videoId,
  })

  const item = data.items?.[0]
  if (!item) return null
  return normalizeVideo(item)
}
