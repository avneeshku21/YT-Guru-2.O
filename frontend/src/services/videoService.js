import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

export const videoService = {
  async getCategories() {
    const { data } = await api.get('/api/videos/categories')
    return data.categories
  },

  async getTopics(categorySlug) {
    const { data } = await api.get(`/api/videos/topics?category=${categorySlug}`)
    return data.topics
  },

  /** Restricted browse: requires both category slug AND topic slug. */
  async search({ category, topic, pageToken = '' } = {}) {
    const params = new URLSearchParams({ category, topic })
    if (pageToken) params.set('pageToken', pageToken)
    const { data } = await api.get(`/api/videos/search?${params.toString()}`)
    return data
  },

  /**
   * Free-text search by keyword, video title, or channel name.
   * @param {string}  q        – search query (2–100 chars)
   * @param {string}  category – optional category slug to narrow results
   * @param {string}  duration – 'any' | 'short' | 'medium' | 'long'
   * @param {string}  sortBy   – 'relevance' | 'date' | 'viewCount' | 'rating'
   * @param {string}  pageToken – YouTube pagination token
   */
  async textSearch({ q, category = '', duration = '', sortBy = 'relevance', pageToken = '' } = {}) {
    const params = new URLSearchParams({ q })
    if (category)              params.set('category', category)
    if (duration && duration !== 'any') params.set('duration', duration)
    if (sortBy && sortBy !== 'relevance') params.set('sortBy', sortBy)
    if (pageToken)             params.set('pageToken', pageToken)
    const { data } = await api.get(`/api/videos/text-search?${params.toString()}`)
    return data
  },

  async getVideo(youtubeId) {
    const { data } = await api.get(`/api/videos/${youtubeId}`)
    return data.video
  },

  async reportVideo(youtubeId, reason = '') {
    const { data } = await api.post(`/api/videos/${youtubeId}/report`, { reason })
    return data
  },
}
