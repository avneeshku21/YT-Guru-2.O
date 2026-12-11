/**
 * Streak calculation utilities.
 * All dates are stored and compared as UTC 'YYYY-MM-DD' strings.
 */

/** Returns today's date as 'YYYY-MM-DD' in UTC. */
export function todayUTC() {
  return new Date().toISOString().slice(0, 10)
}

/** Returns yesterday as 'YYYY-MM-DD' in UTC. */
export function yesterdayUTC() {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - 1)
  return d.toISOString().slice(0, 10)
}

/** Offset a 'YYYY-MM-DD' string by `days` days. */
function offsetDate(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/**
 * Given a sorted array of unique 'YYYY-MM-DD' strings, returns
 * { current, longest }.
 *
 * current: consecutive days ending today OR yesterday.
 * longest: longest consecutive run across all history.
 */
export function calculateStreaks(activeDates = []) {
  if (!activeDates.length) return { current: 0, longest: 0 }

  const sorted = [...new Set(activeDates)].sort()

  // ── Longest streak ──────────────────────────────────────────────────
  let longest = 1
  let run     = 1
  for (let i = 1; i < sorted.length; i++) {
    if (offsetDate(sorted[i - 1], 1) === sorted[i]) {
      run++
      if (run > longest) longest = run
    } else {
      run = 1
    }
  }

  // ── Current streak ──────────────────────────────────────────────────
  const today     = todayUTC()
  const yesterday = yesterdayUTC()
  const last      = sorted[sorted.length - 1]

  // Streak is active only if student was active today or yesterday
  if (last !== today && last !== yesterday) return { current: 0, longest }

  let current = 1
  for (let i = sorted.length - 2; i >= 0; i--) {
    if (offsetDate(sorted[i], 1) === sorted[i + 1]) {
      current++
    } else {
      break
    }
  }

  return { current, longest }
}

/**
 * Merges `newDate` into the activeDates array (no duplicates, stays sorted).
 * Returns the updated array.
 */
export function addActiveDate(activeDates = [], dateStr) {
  if (activeDates.includes(dateStr)) return activeDates
  return [...activeDates, dateStr].sort()
}
