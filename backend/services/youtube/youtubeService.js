/**
 * YouTube Data API v3 service with 7-layer educational content filter.
 *
 * API key is read from process.env.YOUTUBE_API_KEY and NEVER sent to the
 * frontend. All YouTube requests originate from this module on the server.
 *
 * Quota costs (10 000 units/day free tier):
 *   search.list  → 100 units per call
 *   videos.list  →   1 unit per video ID
 *   Per search (~12 results): ~112 units → ~89 searches/day
 */

import ContentConfig from '../../models/ContentConfig.js'
import { ENTERTAINMENT_BLOCKLIST, EDU_BOOST_KEYWORDS, EDUCATIONAL_EXCEPTIONS } from '../../config/educationConfig.js'

const BASE = 'https://www.googleapis.com/youtube/v3'

// ── In-process config cache (invalidated by admin updates) ───────────────
let _blocklist   = null   // loaded from DB, falls back to static config
let _eduKeywords = null
let _cacheTs     = 0
const CONFIG_TTL = 10 * 60 * 1000  // 10 minutes

async function getFilterConfig() {
  if (_blocklist && _eduKeywords && Date.now() - _cacheTs < CONFIG_TTL) {
    return { blocklist: _blocklist, eduKeywords: _eduKeywords }
  }
  try {
    const [blEntry, eduEntry] = await Promise.all([
      ContentConfig.findOne({ key: 'entertainment_blocklist' }).lean(),
      ContentConfig.findOne({ key: 'edu_boost_keywords' }).lean(),
    ])
    _blocklist   = blEntry?.items?.length  ? blEntry.items  : ENTERTAINMENT_BLOCKLIST
    _eduKeywords = eduEntry?.items?.length ? eduEntry.items : EDU_BOOST_KEYWORDS
    _cacheTs     = Date.now()
  } catch {
    _blocklist   = ENTERTAINMENT_BLOCKLIST
    _eduKeywords = EDU_BOOST_KEYWORDS
  }
  return { blocklist: _blocklist, eduKeywords: _eduKeywords }
}

/** Call this after admin updates the config so the cache is refreshed immediately. */
export function invalidateFilterCache() {
  _blocklist = null
  _eduKeywords = null
  _cacheTs = 0
}

// ── Duration helper ───────────────────────────────────────────────────────
export function formatDuration(iso = '') {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return '0:00'
  const h = Number(m[1] || 0), min = Number(m[2] || 0), sec = Number(m[3] || 0)
  if (h > 0) return `${h}:${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
  return `${min}:${String(sec).padStart(2,'0')}`
}

// ── Low-level HTTP wrapper ────────────────────────────────────────────────
async function ytFetch(endpoint, params = {}) {
  const key = process.env.YOUTUBE_API_KEY
  if (!key) throw Object.assign(new Error('YOUTUBE_API_KEY is not configured.'), { code: 'NO_KEY' })

  const url = new URL(`${BASE}/${endpoint}`)
  url.searchParams.set('key', key)
  Object.entries(params).forEach(([k, v]) => v !== undefined && v !== '' && url.searchParams.set(k, v))

  const res  = await fetch(url.toString())
  const json = await res.json()

  if (!res.ok) {
    const reason  = json?.error?.errors?.[0]?.reason || 'unknown'
    const message = json?.error?.message || `YouTube API error ${res.status}`
    const err = new Error(message)
    err.code   = reason === 'quotaExceeded' ? 'QUOTA_EXCEEDED' : 'YT_ERROR'
    err.status = res.status
    throw err
  }
  return json
}

// ── Video normaliser ──────────────────────────────────────────────────────
function normalizeVideo(item) {
  const s  = item.snippet || {}
  const cd = item.contentDetails || {}
  const st = item.statistics || {}
  const id = typeof item.id === 'string' ? item.id : item.id?.videoId
  return {
    youtubeId:         id,
    title:             s.title || '',
    description:       (s.description || '').slice(0, 600),
    thumbnail:         s.thumbnails?.maxres?.url || s.thumbnails?.high?.url || s.thumbnails?.medium?.url || s.thumbnails?.default?.url || '',
    channelId:         s.channelId || '',
    channelName:       s.channelTitle || '',
    rawDuration:       cd.duration || '',
    duration:          formatDuration(cd.duration || ''),
    publishedAt:       s.publishedAt || null,
    viewCount:         Number(st.viewCount || 0),
    likeCount:         Number(st.likeCount || 0),
    tags:              s.tags || [],
    youtubeCategoryId: s.categoryId || '',
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 7-LAYER CONTENT FILTER
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Layer 3 – Metadata relevance.
 * Returns true if title or description contains an educational boost keyword.
 */
function passesMetadataCheck(video, eduKeywords) {
  const text = `${video.title} ${video.description}`.toLowerCase()
  return eduKeywords.some((kw) => text.includes(kw.toLowerCase()))
}

/**
 * Layer 4 – Entertainment filter (context-aware).
 *
 * Does NOT block a video simply because one blocked word appears.
 * Rules:
 *   a) If title contains an educational exception phrase → always allow.
 *   b) If title contains 2+ distinct blocklist terms → reject.
 *   c) If title STARTS WITH or is DOMINATED BY a strong entertainment term → reject.
 *   d) Single weak blocklist term in description only → allow.
 */
function passesEntertainmentFilter(video, blocklist) {
  const title = video.title.toLowerCase()
  const text  = `${video.title} ${video.description}`.toLowerCase()

  // (a) Educational exception overrides everything
  for (const ex of EDUCATIONAL_EXCEPTIONS) {
    if (text.includes(ex.toLowerCase())) return true
  }

  // Count distinct blocklist matches in TITLE only
  let titleHits = 0
  for (const term of blocklist) {
    const t = term.toLowerCase()
    // Whole-word boundary check in title
    if (new RegExp(`(?:^|\\W)${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\W|$)`).test(title)) {
      titleHits++
    }
    if (titleHits >= 2) return false   // (b)
  }

  // (c) Strong terms that dominate the title
  const STRONG = ['comedy', 'prank', 'funny video', 'vlog', 'reaction to', 'mukbang', 'asmr', 'gossip']
  for (const s of STRONG) {
    if (title.startsWith(s) || title.includes(`| ${s}`) || title.includes(`- ${s}`)) return false
  }

  return true
}

/**
 * Run all 7 filter layers against one video.
 * Returns { pass: boolean, reason: string }
 *
 * Layer 1 – Category validation        (done by controller before calling here)
 * Layer 2 – Search query validation    (done by controller – uses predefined searchQuery)
 * Layer 3 – Metadata relevance         (title/description EDU keywords)
 * Layer 4 – Entertainment filter       (context-aware blocklist)
 * Layer 5 – Channel approval           (approved channels pass automatically)
 * Layer 6 – Admin moderation           (rejected videos excluded by controller)
 * Layer 7 – Duplicate prevention       (upsert in controller)
 */
export function applyContentFilters(video, { approvedChannelIds, blocklist, eduKeywords }) {
  // Layer 5 – Approved channel → automatic pass (trusted source)
  if (approvedChannelIds.has(video.channelId)) return { pass: true, reason: 'approved_channel' }

  // Layer 3 – Must have educational signal in metadata
  if (!passesMetadataCheck(video, eduKeywords)) return { pass: false, reason: 'no_edu_signal' }

  // Layer 4 – Must not be entertainment content
  if (!passesEntertainmentFilter(video, blocklist)) return { pass: false, reason: 'entertainment' }

  return { pass: true, reason: 'edu_content' }
}

// ═══════════════════════════════════════════════════════════════════════════
// PUBLIC API
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Search YouTube using a predefined educational search query.
 * The query comes from a topic's searchQuery field – never raw user input.
 * For the text-search endpoint, the query is sanitized by the controller.
 */
export async function searchVideos({ query, pageToken = '', maxResults = 12, videoDuration } = {}) {
  const q = query?.trim()
  if (!q) throw new Error('Search query is required.')

  // Step 1 – search.list (100 quota units)
  const searchData = await ytFetch('search', {
    part:              'snippet',
    type:              'video',
    q,
    safeSearch:        'strict',
    relevanceLanguage: 'en',
    maxResults,
    pageToken:         pageToken || undefined,
    videoDuration:     ['short','medium','long'].includes(videoDuration) ? videoDuration : undefined,
  })

  const ids = (searchData.items || []).map((i) => i.id?.videoId).filter(Boolean)
  if (!ids.length) return { videos: [], nextPageToken: null, totalResults: 0 }

  // Step 2 – videos.list for duration + statistics (~1 unit per ID)
  const detailData = await ytFetch('videos', {
    part: 'snippet,contentDetails,statistics',
    id:   ids.join(','),
  })

  return {
    videos:        (detailData.items || []).map(normalizeVideo),
    nextPageToken: searchData.nextPageToken || null,
    totalResults:  searchData.pageInfo?.totalResults || 0,
  }
}

/**
 * Fetch full details for a single video by YouTube ID.
 */
export async function getVideoDetails(videoId) {
  const data = await ytFetch('videos', {
    part: 'snippet,contentDetails,statistics',
    id:   videoId,
  })
  const item = data.items?.[0]
  return item ? normalizeVideo(item) : null
}

/**
 * Run filters on a batch of raw YouTube results.
 * Returns only videos that passed all applicable layers.
 */
export async function filterVideos(rawVideos, { approvedChannelIds, rejectedIds }) {
  const { blocklist, eduKeywords } = await getFilterConfig()

  return rawVideos
    .filter((v) => !rejectedIds.has(v.youtubeId))          // Layer 6 – moderation
    .map((v) => {
      const { pass, reason } = applyContentFilters(v, { approvedChannelIds, blocklist, eduKeywords })
      return pass ? { ...v, isApprovedChannel: approvedChannelIds.has(v.channelId), filterReason: reason } : null
    })
    .filter(Boolean)
}
