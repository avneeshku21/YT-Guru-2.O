import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token from localStorage if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ytg_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const authService = {
  async login({ email, password }) {
    const { data } = await api.post('/api/auth/login', { email, password })
    if (data.token) localStorage.setItem('ytg_token', data.token)
    return data
  },

  async register(payload) {
    const { data } = await api.post('/api/auth/register', payload)
    return data
  },

  logout() {
    localStorage.removeItem('ytg_token')
  },
}
