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

  async search({ category, topic, pageToken = '' } = {}) {
    const params = new URLSearchParams({ category, topic })
    if (pageToken) params.set('pageToken', pageToken)
    const { data } = await api.get(`/api/videos/search?${params.toString()}`)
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
