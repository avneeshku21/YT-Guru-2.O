/**
 * YouTube Data API v3 service with multi-layer educational content filter.
 *
 * API key is read from process.env.YOUTUBE_API_KEY and NEVER sent to the
 * frontend. All YouTube requests originate from this module on the server.
 *
 * Filter result trichotomy:
 *   pass      – show to students immediately
 *   uncertain – send to admin moderation queue (status = "pending")
 *   reject    – silently discard; never shown
 *
 * Quota costs (10 000 units/day free tier):
 *   search.list → 100 units per call
 *   videos.list →   1 unit per video ID
 *   Per search (~12 results): ~112 units → ~89 searches/day
 */

import ContentConfig from '../../models/ContentConfig.js'
import {
  ENTERTAINMENT_BLOCKLIST,
  STRONG_ENTERTAINMENT_BLOCKLIST,
  EDU_BOOST_KEYWORDS,
  EDUCATIONAL_EXCEPTIONS,
  NON_EDU_YT_CATEGORY_IDS,
  UNCERTAIN_YT_CATEGORY_IDS,
} from '../../config/educationConfig.js'

const BASE = 'https://www.googleapis.com/youtube/v3'

// ── In-process config cache (invalidated by admin updates) ─────────────────
let _blocklist       = null
let _strongBlocklist = null
let _eduKeywords     = null
let _cacheTs         = 0
const CONFIG_TTL = 10 * 60 * 1000  // 10 minutes

async function getFilterConfig() {
  if (_blocklist && _strongBlocklist && _eduKeywords && Date.now() - _cacheTs < CONFIG_TTL) {
    return { blocklist: _blocklist, strongBlocklist: _strongBlocklist, eduKeywords: _eduKeywords }
  }
  try {
    const [blEntry, sbEntry, eduEntry] = await Promise.all([
      ContentConfig.findOne({ key: 'entertainment_blocklist' }).lean(),
      ContentConfig.findOne({ key: 'strong_entertainment_blocklist' }).lean(),
      ContentConfig.findOne({ key: 'edu_boost_keywords' }).lean(),
    ])
    _blocklist       = blEntry?.items?.length  ? blEntry.items  : ENTERTAINMENT_BLOCKLIST
    _strongBlocklist = sbEntry?.items?.length  ? sbEntry.items  : STRONG_ENTERTAINMENT_BLOCKLIST
    _eduKeywords     = eduEntry?.items?.length ? eduEntry.items : EDU_BOOST_KEYWORDS
    _cacheTs         = Date.now()
  } catch {
    _blocklist       = ENTERTAINMENT_BLOCKLIST
    _strongBlocklist = STRONG_ENTERTAINMENT_BLOCKLIST
    _eduKeywords     = EDU_BOOST_KEYWORDS
  }
  return { blocklist: _blocklist, strongBlocklist: _strongBlocklist, eduKeywords: _eduKeywords }
}

export function invalidateFilterCache() {
  _blocklist       = null
  _strongBlocklist = null
  _eduKeywords     = null
  _cacheTs         = 0
}

// ── Duration helper ──────────────────────────────────────────────────────────
export function formatDuration(iso = '') {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return '0:00'
  const h = Number(m[1] || 0), min = Number(m[2] || 0), sec = Number(m[3] || 0)
  if (h > 0) return `${h}:${String(min).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
  return `${min}:${String(sec).padStart(2,'0')}`
}

/** Parse ISO 8601 duration string to total seconds. */
function parseDurationSeconds(iso = '') {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!m) return 0
  return Number(m[1] || 0) * 3600 + Number(m[2] || 0) * 60 + Number(m[3] || 0)
}

// ── Low-level HTTP wrapper ───────────────────────────────────────────────────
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
    const err     = new Error(message)
    err.code      = reason === 'quotaExceeded' ? 'QUOTA_EXCEEDED' : 'YT_ERROR'
    err.status    = res.status
    throw err
  }
  return json
}

// ── Video normaliser ─────────────────────────────────────────────────────────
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
    durationSeconds:   parseDurationSeconds(cd.duration || ''),
    publishedAt:       s.publishedAt || null,
    viewCount:         Number(st.viewCount || 0),
    likeCount:         Number(st.likeCount || 0),
    tags:              s.tags || [],
    youtubeCategoryId: s.categoryId || '',
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// MULTI-LAYER CONTENT FILTER
//
// Returns one of three outcomes:
//   { result: 'pass',      reason }   → show to students
//   { result: 'uncertain', reason }   → send to admin moderation queue
//   { result: 'reject',    reason }   → silently discard
// ═══════════════════════════════════════════════════════════════════════════

/** Escape special regex chars in a term. */
function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }

/** Whole-word check in a string. */
function wordMatch(term, text) {
  return new RegExp(`(?:^|\\W)${escRe(term.toLowerCase())}(?:\\W|$)`).test(text)
}

/**
 * Layer A – YouTube category ID.
 * Videos categorised by YouTube itself as Music (10), Gaming (20),
 * Entertainment (24), or Sports (17) are rejected immediately.
 * "Howto & Style" (26) and "People & Blogs" (22) are uncertain.
 */
function checkYtCategory(video) {
  const catId = video.youtubeCategoryId
  if (!catId) return { result: 'unknown' }
  if (NON_EDU_YT_CATEGORY_IDS.has(catId))     return { result: 'reject',    reason: `yt_category_${catId}` }
  if (UNCERTAIN_YT_CATEGORY_IDS.has(catId))   return { result: 'uncertain', reason: `yt_category_${catId}_uncertain` }
  return { result: 'pass', reason: 'yt_category_ok' }
}

/**
 * Layer B – Very short videos (Shorts).
 * Videos under 65 seconds are YouTube Shorts, mostly entertainment.
 * We flag them as "uncertain" rather than outright reject to avoid
 * discarding rare genuine short educational snippets.
 */
function checkDuration(video) {
  if (video.durationSeconds > 0 && video.durationSeconds < 65) {
    return { result: 'uncertain', reason: 'short_video_possible_shorts' }
  }
  return { result: 'pass', reason: 'duration_ok' }
}

/**
 * Layer C – Strong blocklist.
 * Any single match from STRONG_ENTERTAINMENT_BLOCKLIST in the title
 * causes immediate rejection – these terms are unambiguously non-educational.
 */
function checkStrongBlocklist(title, strongBlocklist) {
  for (const term of strongBlocklist) {
    if (wordMatch(term, title)) {
      return { result: 'reject', reason: `strong_block:${term}` }
    }
  }
  return { result: 'pass', reason: 'no_strong_block' }
}

/**
 * Layer D – Educational signal check (title + description).
 *
 * Title signal (strong): any EDU keyword in the video TITLE → confident pass.
 * Description signal (soft): keyword only in description → soft pass.
 *   Soft pass is used when the title alone is ambiguous (e.g., Hindi-language
 *   titles from educational channels like "Chai aur Code").
 * No signal anywhere → uncertain (admin review).
 */
function checkEduSignal(video, eduKeywords) {
  const title = video.title.toLowerCase()
  const desc  = (video.description || '').toLowerCase()

  // Strong signal: keyword in title
  if (eduKeywords.some((kw) => title.includes(kw.toLowerCase()))) {
    return { result: 'pass', reason: 'edu_title_signal' }
  }

  // Soft signal: keyword in description — still a pass, but reason differs
  if (desc.length > 20 && eduKeywords.some((kw) => desc.includes(kw.toLowerCase()))) {
    return { result: 'pass', reason: 'edu_desc_signal' }
  }

  // No signal → uncertain; admin reviews these
  return { result: 'uncertain', reason: 'no_edu_signal' }
}

/**
 * Layer E – Entertainment blocklist (context-aware).
 * 2+ hits in the title → reject.
 * 1 hit is acceptable unless combined with no edu title signal.
 * Educational exceptions override everything.
 */
function checkEntertainmentBlocklist(video, blocklist) {
  const title = video.title.toLowerCase()
  const text  = `${video.title} ${video.description}`.toLowerCase()

  // Exceptions override everything
  for (const ex of EDUCATIONAL_EXCEPTIONS) {
    if (text.includes(ex.toLowerCase())) return { result: 'pass', reason: 'edu_exception' }
  }

  let titleHits = 0
  for (const term of blocklist) {
    if (wordMatch(term, title)) titleHits++
    if (titleHits >= 2) return { result: 'reject', reason: 'entertainment_2hits' }
  }

  if (titleHits === 1) return { result: 'uncertain', reason: 'entertainment_1hit' }

  return { result: 'pass', reason: 'no_entertainment_signal' }
}

/**
 * Run all filter layers for one video.
 * Approved-channel videos bypass Layers C–E (but still checked for
 * YouTube category and duration to catch mis-categorised uploads).
 *
 * Returns: { result: 'pass'|'uncertain'|'reject', reason: string }
 */
export function applyContentFilters(video, { approvedChannelIds, blocklist, strongBlocklist, eduKeywords }) {
  const isApprovedChannel = approvedChannelIds.has(video.channelId)

  // Layer A – YouTube category (applied to ALL videos, including approved channels)
  const catCheck = checkYtCategory(video)
  if (catCheck.result === 'reject') return catCheck

  // Layer B – Very short video (applied to ALL videos)
  const durCheck = checkDuration(video)
  if (durCheck.result === 'uncertain' && !isApprovedChannel) return durCheck

  // Approved-channel shortcut: pass after category & duration check
  if (isApprovedChannel) return { result: 'pass', reason: 'approved_channel' }

  // Layer C – Strong blocklist (non-approved channels only)
  const strongCheck = checkStrongBlocklist(video.title, strongBlocklist)
  if (strongCheck.result === 'reject') return strongCheck

  // Layer D – Edu signal in title or description (non-approved channels)
  const eduCheck = checkEduSignal(video, eduKeywords)

  // Layer E – Entertainment blocklist
  const entCheck = checkEntertainmentBlocklist(video, blocklist)
  if (entCheck.result === 'reject') return entCheck

  // If entertainment has 1 hit AND no edu signal → reject
  if (entCheck.result === 'uncertain' && eduCheck.result === 'uncertain') {
    return { result: 'reject', reason: 'entertainment_hit_no_edu_signal' }
  }

  // If no edu signal but no entertainment hits → uncertain (admin review)
  if (eduCheck.result === 'uncertain') {
    return { result: 'uncertain', reason: 'no_edu_signal' }
  }

  // If entertainment has 1 hit but edu signal present → uncertain
  if (entCheck.result === 'uncertain') {
    return { result: 'uncertain', reason: 'entertainment_1hit_needs_review' }
  }

  return { result: 'pass', reason: 'edu_content' }
}

// ═══════════════════════════════════════════════════════════════════════════
// PUBLIC API
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Search YouTube for educational content.
 * The query must be pre-validated by the controller before calling here.
 *
 * @param {object} opts
 * @param {string}  opts.query           Sanitized educational search query
 * @param {string}  [opts.pageToken]     YouTube pagination token
 * @param {number}  [opts.maxResults=20] Results per page (20 to survive filter attrition)
 * @param {string}  [opts.videoDuration] 'short'|'medium'|'long'
 * @param {string}  [opts.channelId]     Restrict to this channel
 * @param {string}  [opts.order]         'relevance'|'date'|'viewCount'|'rating'
 */
export async function searchVideos({ query, pageToken = '', maxResults = 20, videoDuration, channelId, order } = {}) {
  const q = query?.trim()
  if (!q) throw new Error('Search query is required.')

  const validOrders = ['relevance', 'date', 'viewCount', 'rating', 'title']
  const searchData = await ytFetch('search', {
    part:              'snippet',
    type:              'video',
    q,
    safeSearch:        'strict',
    relevanceLanguage: 'en',
    maxResults,
    pageToken:         pageToken || undefined,
    videoDuration:     ['short','medium','long'].includes(videoDuration) ? videoDuration : undefined,
    channelId:         channelId || undefined,
    order:             validOrders.includes(order) ? order : undefined,
  })

  const ids = (searchData.items || []).map((i) => i.id?.videoId).filter(Boolean)
  if (!ids.length) return { videos: [], nextPageToken: null, totalResults: 0 }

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
 * Search YouTube for a channel by name or handle.
 * Returns the best-matching channel's metadata, or null if not found.
 * Quota cost: 100 units (search.list).
 */
export async function searchChannel(query) {
  const q = query?.trim().replace(/^@/, '')  // strip leading @ for search
  if (!q) return null

  const data = await ytFetch('search', {
    part:       'snippet',
    type:       'channel',
    q,
    maxResults: 3,
  })

  const item = data.items?.[0]
  if (!item) return null

  return {
    channelId:   item.snippet.channelId,
    channelName: item.snippet.channelTitle,
    description: (item.snippet.description || '').slice(0, 300),
    thumbnail:   item.snippet.thumbnails?.default?.url || '',
  }
}

/**
 * Fetch recent uploads from a specific YouTube channel.
 *
 * Uses the channel's uploads playlist to avoid a separate `search` quota cost.
 * Quota: 1 (channels.list) + 1 (playlistItems.list) + 1 (videos.list) = ~3 units.
 *
 * @param {string} channelId   The YouTube channel ID
 * @param {object} opts
 * @param {number} opts.maxResults  Max videos to fetch (default 12)
 * @param {string} opts.pageToken   Pagination token
 */
export async function getChannelVideos(channelId, { maxResults = 12, pageToken = '' } = {}) {
  if (!channelId) throw new Error('channelId is required.')

  // Step 1 – get the channel's uploads playlist ID
  const channelData = await ytFetch('channels', {
    part: 'snippet,contentDetails',
    id:   channelId,
  })

  const channelItem = channelData.items?.[0]
  if (!channelItem) return { videos: [], nextPageToken: null, channelName: '' }

  const uploadsPlaylistId = channelItem.contentDetails?.relatedPlaylists?.uploads
  if (!uploadsPlaylistId) return { videos: [], nextPageToken: null, channelName: channelItem.snippet?.title || '' }

  // Step 2 – list items from the uploads playlist
  const playlistData = await ytFetch('playlistItems', {
    part:       'contentDetails',
    playlistId: uploadsPlaylistId,
    maxResults,
    pageToken:  pageToken || undefined,
  })

  const videoIds = (playlistData.items || [])
    .map((i) => i.contentDetails?.videoId)
    .filter(Boolean)

  if (!videoIds.length) {
    return { videos: [], nextPageToken: playlistData.nextPageToken || null, channelName: channelItem.snippet?.title || '' }
  }

  // Step 3 – fetch full video details
  const detailData = await ytFetch('videos', {
    part: 'snippet,contentDetails,statistics',
    id:   videoIds.join(','),
  })

  return {
    videos:       (detailData.items || []).map(normalizeVideo),
    nextPageToken: playlistData.nextPageToken || null,
    channelName:   channelItem.snippet?.title || '',
  }
}

/** Fetch full details for a single video by YouTube ID. */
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
 *
 * @param {object} opts
 * @param {Set}    opts.approvedChannelIds  Channel IDs that are pre-approved
 * @param {Set}    opts.rejectedIds         Video IDs the admin has rejected
 * @param {boolean} [opts.lenient=false]
 *   When true (text-search / channel-search), uncertain videos that have
 *   NO entertainment signals are also added to `passed` so students can
 *   see them.  They are still queued for admin review regardless.
 *   This prevents 0-result pages caused by strict keyword matching while
 *   still blocking genuine entertainment content.
 *
 * Returns:
 *   passed    – videos to show students (always includes firmly-educational;
 *               in lenient mode also includes benign-uncertain)
 *   uncertain – ALL uncertain videos (admin review queue, independent of mode)
 */
export async function filterVideos(rawVideos, { approvedChannelIds, rejectedIds, lenient = false }) {
  const { blocklist, strongBlocklist, eduKeywords } = await getFilterConfig()

  const passed    = []
  const uncertain = []

  for (const v of rawVideos) {
    // Layer 6 – admin-rejected: always discard
    if (rejectedIds.has(v.youtubeId)) continue

    const { result, reason } = applyContentFilters(v, {
      approvedChannelIds,
      blocklist,
      strongBlocklist,
      eduKeywords,
    })

    if (result === 'pass') {
      passed.push({ ...v, isApprovedChannel: approvedChannelIds.has(v.channelId), filterReason: reason })
    } else if (result === 'uncertain') {
      // Always queue for admin review
      uncertain.push({ ...v, filterReason: reason })

      // In lenient mode: also show to students if no entertainment signal present.
      // This handles legitimate educational videos that lack explicit edu keywords
      // in the title/description (e.g. "What is Recursion? | #31") and very-short
      // clips from known educational creators.
      if (lenient && !reason.includes('entertainment')) {
        passed.push({ ...v, isApprovedChannel: approvedChannelIds.has(v.channelId), filterReason: reason })
      }
    }
    // 'reject' → silently dropped
  }

  return { passed, uncertain }
}

/**
 * Analyze a batch of raw YouTube results for ADMIN use.
 * Unlike filterVideos, this returns ALL videos annotated with their
 * filter result and reason so an admin can make informed approve/reject decisions.
 * Nothing is silently dropped.
 */
export async function analyzeVideos(rawVideos, { approvedChannelIds }) {
  const { blocklist, strongBlocklist, eduKeywords } = await getFilterConfig()

  return rawVideos.map((v) => {
    const { result, reason } = applyContentFilters(v, {
      approvedChannelIds,
      blocklist,
      strongBlocklist,
      eduKeywords,
    })
    return {
      ...v,
      filterResult:      result,   // 'pass' | 'uncertain' | 'reject'
      filterReason:      reason,
      isApprovedChannel: approvedChannelIds.has(v.channelId),
    }
  })
}
