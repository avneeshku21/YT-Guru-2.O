import Progress from '../models/Progress.js'
import Streak   from '../models/Streak.js'
import { calculateStreaks, addActiveDate, todayUTC } from '../services/streakService.js'

/* ═══════════════════════════════════════════════════
   POST /api/progress/watch
   Records that a student watched (or re-watched) a video.
   Upserts one Progress doc per (userId, youtubeId).
   Also updates the streak for today.
   ═══════════════════════════════════════════════════ */
export const recordWatch = async (req, res) => {
  const userId = req.user._id
  const {
    youtubeId, videoTitle = '', channelName = '', thumbnailUrl = '',
    categorySlug = '', categoryName = '', topicSlug = '', topicName = '',
    durationMinutes = 0,
  } = req.body

  if (!youtubeId?.trim()) {
    return res.status(400).json({ success: false, message: 'youtubeId is required.' })
  }

  try {
    const now = new Date()

    // ── Upsert progress record ──────────────────────────────────────────
    const existing = await Progress.findOne({ userId, youtubeId })

    if (existing) {
      existing.lastWatchedAt = now
      existing.watchCount   += 1
      if (videoTitle)      existing.videoTitle    = videoTitle
      if (channelName)     existing.channelName   = channelName
      if (categorySlug)    existing.categorySlug  = categorySlug
      if (categoryName)    existing.categoryName  = categoryName
      if (topicSlug)       existing.topicSlug     = topicSlug
      if (topicName)       existing.topicName     = topicName
      if (durationMinutes) existing.durationMinutes = durationMinutes
      await existing.save()
    } else {
      await Progress.create({
        userId, youtubeId, videoTitle, channelName, thumbnailUrl,
        categorySlug, categoryName, topicSlug, topicName,
        durationMinutes: Number(durationMinutes) || 0,
        firstWatchedAt: now, lastWatchedAt: now,
      })
    }

    // ── Update streak ───────────────────────────────────────────────────
    const today  = todayUTC()
    let streak   = await Streak.findOne({ userId })

    if (!streak) {
      streak = new Streak({ userId, activeDates: [today] })
    } else {
      streak.activeDates = addActiveDate(streak.activeDates, today)
    }

    const { current, longest } = calculateStreaks(streak.activeDates)
    streak.currentStreak  = current
    streak.longestStreak  = Math.max(streak.longestStreak, longest)
    streak.lastActiveDate = today
    await streak.save()

    return res.status(200).json({ success: true, message: 'Progress recorded.' })
  } catch (err) {
    if (err.code === 11000) {
      // Race condition duplicate – not an error
      return res.status(200).json({ success: true, message: 'Already recorded.' })
    }
    console.error('recordWatch error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to record progress.' })
  }
}

/* ═══════════════════════════════════════════════════
   POST /api/progress/complete
   Explicitly marks a video as completed.
   ═══════════════════════════════════════════════════ */
export const markComplete = async (req, res) => {
  const userId = req.user._id
  const { youtubeId } = req.body

  if (!youtubeId?.trim()) {
    return res.status(400).json({ success: false, message: 'youtubeId is required.' })
  }

  try {
    const progress = await Progress.findOne({ userId, youtubeId })
    if (!progress) {
      return res.status(404).json({ success: false, message: 'No watch record found. Watch the video first.' })
    }
    if (progress.isCompleted) {
      return res.status(200).json({ success: true, message: 'Already completed.' })
    }
    progress.isCompleted = true
    progress.completedAt = new Date()
    await progress.save()
    return res.status(200).json({ success: true, message: 'Video marked as complete!' })
  } catch (err) {
    console.error('markComplete error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to mark complete.' })
  }
}

/* ═══════════════════════════════════════════════════
   POST /api/progress/watch-time
   Increments the actual watched seconds for a video.
   Called by the frontend every ~60 s while playing,
   and once more on page unload.
   ═══════════════════════════════════════════════════ */
export const updateWatchTime = async (req, res) => {
  const { youtubeId, seconds } = req.body
  const secs = Number(seconds)

  if (!youtubeId?.trim() || !secs || secs <= 0) {
    return res.status(400).json({ success: false, message: 'youtubeId and positive seconds are required.' })
  }

  try {
    // Only increment – never create a new record here (recordWatch does that)
    await Progress.findOneAndUpdate(
      { userId: req.user._id, youtubeId: youtubeId.trim() },
      { $inc: { watchedSeconds: Math.round(secs) } }
    )
    return res.json({ success: true })
  } catch (err) {
    console.error('updateWatchTime:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to update watch time.' })
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/progress/analytics
   Returns full analytics for the logged-in student.
   ═══════════════════════════════════════════════════ */
export const getAnalytics = async (req, res) => {
  const userId = req.user._id

  try {
    const [allProgress, streak] = await Promise.all([
      Progress.find({ userId }).lean(),
      Streak.findOne({ userId }).lean(),
    ])

    const totalWatched   = allProgress.length
    const totalCompleted = allProgress.filter((p) => p.isCompleted).length

    // Use actual watched seconds when available; fall back to 0 for old records
    // (we no longer count video duration as "time spent")
    const totalWatchedSeconds = allProgress.reduce((s, p) => s + (p.watchedSeconds || 0), 0)
    const totalMinutes        = Math.round(totalWatchedSeconds / 60)

    // ── Weekly activity (last 7 days) ───────────────────────────────────
    const weekly = buildWeeklyActivity(allProgress)

    // ── Monthly activity (last 4 weeks) ────────────────────────────────
    const monthly = buildMonthlyActivity(allProgress)

    // ── Top categories ──────────────────────────────────────────────────
    const catMap = {}
    for (const p of allProgress) {
      if (p.categoryName) catMap[p.categoryName] = (catMap[p.categoryName] || 0) + 1
    }
    const topCategories = Object.entries(catMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    return res.json({
      success: true,
      analytics: {
        totalWatched,
        totalCompleted,
        totalMinutes,
        currentStreak: streak?.currentStreak  || 0,
        longestStreak: streak?.longestStreak  || 0,
        lastActiveDate: streak?.lastActiveDate || null,
        weekly,
        monthly,
        topCategories,
      },
    })
  } catch (err) {
    console.error('getAnalytics error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load analytics.' })
  }
}

/* ═══════════════════════════════════════════════════
   GET /api/progress/streak
   Returns only streak data (lighter endpoint).
   ═══════════════════════════════════════════════════ */
export const getStreak = async (req, res) => {
  try {
    const streak = await Streak.findOne({ userId: req.user._id }).lean()
    return res.json({
      success: true,
      currentStreak: streak?.currentStreak  || 0,
      longestStreak: streak?.longestStreak  || 0,
      lastActiveDate: streak?.lastActiveDate || null,
    })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to load streak.' })
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────

function dateStr(d) {
  return d.toISOString().slice(0, 10)
}

function buildWeeklyActivity(progressList) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const result = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setUTCDate(d.getUTCDate() - (6 - i))
    return { name: days[d.getUTCDay()], date: dateStr(d), videos: 0, minutes: 0 }
  })

  for (const p of progressList) {
    if (!p.lastWatchedAt) continue
    const dStr = dateStr(new Date(p.lastWatchedAt))
    const slot  = result.find((r) => r.date === dStr)
    if (slot) { slot.videos++; slot.minutes += p.durationMinutes || 0 }
  }
  return result.map(({ name, videos, minutes }) => ({ name, videos, minutes: Math.round(minutes) }))
}

function buildMonthlyActivity(progressList) {
  const result = Array.from({ length: 4 }, (_, i) => ({
    name:    `Week ${4 - i}`,
    weekStart: (() => { const d = new Date(); d.setUTCDate(d.getUTCDate() - 7 * i - 6); return dateStr(d) })(),
    weekEnd:   (() => { const d = new Date(); d.setUTCDate(d.getUTCDate() - 7 * i);     return dateStr(d) })(),
    videos: 0, minutes: 0,
  })).reverse()

  for (const p of progressList) {
    if (!p.lastWatchedAt) continue
    const dStr = dateStr(new Date(p.lastWatchedAt))
    const slot  = result.find((r) => dStr >= r.weekStart && dStr <= r.weekEnd)
    if (slot) { slot.videos++; slot.minutes += p.durationMinutes || 0 }
  }
  return result.map(({ name, videos, minutes }) => ({ name, videos, minutes: Math.round(minutes) }))
}
