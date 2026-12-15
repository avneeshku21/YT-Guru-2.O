import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

export const authService = {
  async login({ email, password, rememberMe = false }) {
    const { data } = await api.post('/api/auth/login', { email, password, rememberMe })
    return data
  },

  async register(payload) {
    const { data } = await api.post('/api/auth/register', payload)
    return data
  },

  async logout() {
    const { data } = await api.post('/api/auth/logout')
    return data
  },

  async getMe() {
    const { data } = await api.get('/api/auth/me')
    return data
  },

  /** Update editable profile fields (name, mobile, education, interests …). */
  async updateProfile(payload) {
    const { data } = await api.put('/api/auth/profile', payload)
    return data
  },

  /** Change own password – requires current password verification. */
  async changePassword({ currentPassword, newPassword }) {
    const { data } = await api.put('/api/auth/password', { currentPassword, newPassword })
    return data
  },
}
