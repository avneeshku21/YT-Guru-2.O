import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

export const lmsService = {
  // ── Dashboard ─────────────────────────────────────────────────────
  getDashboard() {
    return api.get('/api/lms/dashboard').then((r) => r.data.dashboard)
  },

  // ── Playlists ─────────────────────────────────────────────────────
  listPlaylists() {
    return api.get('/api/lms/playlists').then((r) => r.data.playlists)
  },
  createPlaylist(name, description = '') {
    return api.post('/api/lms/playlists', { name, description }).then((r) => r.data.playlist)
  },
  getPlaylist(id) {
    return api.get(`/api/lms/playlists/${id}`).then((r) => r.data.playlist)
  },
  updatePlaylist(id, payload) {
    return api.put(`/api/lms/playlists/${id}`, payload).then((r) => r.data.playlist)
  },
  deletePlaylist(id) {
    return api.delete(`/api/lms/playlists/${id}`).then((r) => r.data)
  },

  // ── Playlist video management ─────────────────────────────────────
  addVideo(playlistId, payload) {
    return api.post(`/api/lms/playlists/${playlistId}/videos`, payload).then((r) => r.data)
  },
  removeVideo(playlistId, youtubeId) {
    return api
      .delete(`/api/lms/playlists/${playlistId}/videos/${youtubeId}`)
      .then((r) => r.data)
  },
  reorderVideos(playlistId, orderedIds) {
    return api
      .put(`/api/lms/playlists/${playlistId}/videos/reorder`, { orderedIds })
      .then((r) => r.data)
  },
  toggleVideoComplete(playlistId, youtubeId) {
    return api
      .put(`/api/lms/playlists/${playlistId}/videos/${youtubeId}/complete`)
      .then((r) => r.data)
  },

  // ── Notes ─────────────────────────────────────────────────────────
  getNote(youtubeId) {
    return api.get(`/api/lms/notes/${youtubeId}`).then((r) => r.data.note)
  },
  saveNote(youtubeId, content, videoTitle = '') {
    return api
      .put(`/api/lms/notes/${youtubeId}`, { content, videoTitle })
      .then((r) => r.data.note)
  },
}
