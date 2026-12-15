import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

export const adminService = {
  // ── Stats ─────────────────────────────────────────────────────────────
  getStats: ()                           => api.get('/api/admin/stats').then(r => r.data.stats),

  // ── Users ─────────────────────────────────────────────────────────────
  listUsers: (params = {})               => api.get('/api/admin/users', { params }).then(r => r.data),
  getUser:   (id)                        => api.get(`/api/admin/users/${id}`).then(r => r.data),
  suspendUser: (id, reason = '')         => api.patch(`/api/admin/users/${id}/suspend`, { reason }).then(r => r.data),
  reactivateUser: (id)                   => api.patch(`/api/admin/users/${id}/reactivate`).then(r => r.data),
  deleteUser: (id)                       => api.delete(`/api/admin/users/${id}`).then(r => r.data),

  // ── Videos ────────────────────────────────────────────────────────────
  getPendingVideos: (params = {})        => api.get('/api/admin/videos/pending', { params }).then(r => r.data),
  getApprovedVideos: (params = {})       => api.get('/api/admin/videos/approved', { params }).then(r => r.data),
  moderateVideo: (youtubeId, status, reason = '') =>
    api.patch(`/api/admin/videos/${youtubeId}/moderate`, { status, reason }).then(r => r.data),

  /**
   * Admin-only YouTube search that returns ALL results with filter scores.
   * Allows the admin to discover, review and approve/reject educational videos.
   * @param {{ q: string, pageToken?: string }} params
   */
  discoverVideos: (params = {})          => api.get('/api/admin/discover', { params }).then(r => r.data),

  // ── Channels ──────────────────────────────────────────────────────────
  listChannels: ()                       => api.get('/api/admin/channels').then(r => r.data.channels),
  addChannel: (payload)                  => api.post('/api/admin/channels', payload).then(r => r.data),
  toggleChannel: (channelId)             => api.patch(`/api/admin/channels/${channelId}/toggle`).then(r => r.data),
  deleteChannel: (channelId)             => api.delete(`/api/admin/channels/${channelId}`).then(r => r.data),

  // ── Categories ────────────────────────────────────────────────────────
  listCategories: ()                     => api.get('/api/admin/categories').then(r => r.data.categories),
  createCategory: (payload)              => api.post('/api/admin/categories', payload).then(r => r.data),
  updateCategory: (id, payload)          => api.put(`/api/admin/categories/${id}`, payload).then(r => r.data),
  deleteCategory: (id)                   => api.delete(`/api/admin/categories/${id}`).then(r => r.data),
  toggleCategory: (id)                   => api.patch(`/api/admin/categories/${id}/toggle`).then(r => r.data),
}
