import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

export const progressService = {
  /** Record that the student watched a video (called on Watch page mount). */
  recordWatch(payload) {
    return api.post('/api/progress/watch', payload).then((r) => r.data)
  },

  /** Mark a video as explicitly completed. */
  markComplete(youtubeId) {
    return api.post('/api/progress/complete', { youtubeId }).then((r) => r.data)
  },

  /** Accumulate actual seconds the student played a video. */
  updateWatchTime(youtubeId, seconds) {
    return api.post('/api/progress/watch-time', { youtubeId, seconds }).then((r) => r.data)
  },

  /** Full analytics for the dashboard. */
  getAnalytics() {
    return api.get('/api/progress/analytics').then((r) => r.data.analytics)
  },

  getStreak() {
    return api.get('/api/progress/streak').then((r) => r.data)
  },

  getGoal() {
    return api.get('/api/goals').then((r) => r.data.goal)
  },

  updateGoal(payload) {
    return api.put('/api/goals', payload).then((r) => r.data)
  },
}

export const certificateService = {
  list() {
    return api.get('/api/certificates').then((r) => r.data.certificates)
  },

  eligible() {
    return api.get('/api/certificates/eligible').then((r) => r.data.eligible)
  },

  generate(categorySlug, topicSlug) {
    return api.post('/api/certificates/generate', { categorySlug, topicSlug }).then((r) => r.data)
  },

  /** Public – no auth cookie needed. */
  verify(certId) {
    return api.get(`/api/certificates/verify/${certId}`).then((r) => r.data)
  },
}
