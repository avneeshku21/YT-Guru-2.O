import LearningGoal from '../models/LearningGoal.js'
import Progress     from '../models/Progress.js'

/* ═══════════════════════════════════════════════════
   GET /api/goals
   Returns the student's current goal + this-week progress.
   ═══════════════════════════════════════════════════ */
export const getGoal = async (req, res) => {
  const userId = req.user._id
  try {
    let goal = await LearningGoal.findOne({ userId }).lean()
    if (!goal) goal = { weeklyVideoTarget: 5, weeklyMinuteTarget: 30 }

    const { videos, minutes } = await thisWeekStats(userId)

    return res.json({
      success: true,
      goal: {
        weeklyVideoTarget:  goal.weeklyVideoTarget,
        weeklyMinuteTarget: goal.weeklyMinuteTarget,
        thisWeekVideos:     videos,
        thisWeekMinutes:    minutes,
        videoProgress:  Math.min(100, Math.round((videos  / goal.weeklyVideoTarget)  * 100)),
        minuteProgress: Math.min(100, Math.round((minutes / goal.weeklyMinuteTarget) * 100)),
      },
    })
  } catch (err) {
    console.error('getGoal error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to load goal.' })
  }
}

/* ═══════════════════════════════════════════════════
   PUT /api/goals
   Creates or updates the student's weekly learning goal.
   Body: { weeklyVideoTarget, weeklyMinuteTarget }
   ═══════════════════════════════════════════════════ */
export const upsertGoal = async (req, res) => {
  const userId = req.user._id
  const { weeklyVideoTarget, weeklyMinuteTarget } = req.body

  if (!weeklyVideoTarget && !weeklyMinuteTarget) {
    return res.status(400).json({ success: false, message: 'Provide at least one goal field.' })
  }
  const update = {}
  if (weeklyVideoTarget)  update.weeklyVideoTarget  = Math.min(100, Math.max(1, Number(weeklyVideoTarget)))
  if (weeklyMinuteTarget) update.weeklyMinuteTarget = Math.min(600, Math.max(5, Number(weeklyMinuteTarget)))

  try {
    const goal = await LearningGoal.findOneAndUpdate(
      { userId },
      { $set: update },
      { upsert: true, new: true }
    )
    return res.json({ success: true, goal, message: 'Goal updated!' })
  } catch (err) {
    console.error('upsertGoal error:', err.message)
    return res.status(500).json({ success: false, message: 'Failed to update goal.' })
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────
async function thisWeekStats(userId) {
  const weekStart = new Date()
  weekStart.setUTCDate(weekStart.getUTCDate() - weekStart.getUTCDay())  // Sunday
  weekStart.setUTCHours(0, 0, 0, 0)

  const records = await Progress.find({
    userId,
    lastWatchedAt: { $gte: weekStart },
  }).lean()

  const videos  = records.length
  const minutes = Math.round(records.reduce((s, p) => s + (p.durationMinutes || 0), 0))
  return { videos, minutes }
}
