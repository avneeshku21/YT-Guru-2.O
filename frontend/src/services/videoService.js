import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

export const videoService = {
  /** Fetch active categories for the category filter */
  async getCategories() {
    const { data } = await api.get('/api/videos/categories')
    return data.categories
  },

  /**
   * Search educational videos.
   * @param {string} q           – search term
   * @param {string} category    – category slug (optional)
   * @param {string} pageToken   – YouTube page token for pagination
   */
  async search({ q = '', category = '', pageToken = '' } = {}) {
    const params = new URLSearchParams()
    if (q)         params.set('q', q)
    if (category)  params.set('category', category)
    if (pageToken) params.set('pageToken', pageToken)
    const { data } = await api.get(`/api/videos/search?${params.toString()}`)
    return data   // { videos, nextPageToken, totalResults }
  },

  /** Fetch full details for a single video */
  async getVideo(youtubeId) {
    const { data } = await api.get(`/api/videos/${youtubeId}`)
    return data.video
  },

  /** Report an inappropriate or irrelevant video */
  async reportVideo(youtubeId, reason = '') {
    const { data } = await api.post(`/api/videos/${youtubeId}/report`, { reason })
    return data
  },
}
