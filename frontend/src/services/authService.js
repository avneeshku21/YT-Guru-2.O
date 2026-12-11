import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

/**
 * Axios instance with credentials enabled so the browser automatically
 * sends the HTTP-only cookie on every request. No token is ever stored
 * in localStorage or sessionStorage.
 */
const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

export const authService = {
  /** Send login credentials; backend sets the HTTP-only cookie. */
  async login({ email, password, rememberMe = false }) {
    const { data } = await api.post('/api/auth/login', { email, password, rememberMe })
    return data
  },

  /** Register a new student account. Does not log in automatically. */
  async register(payload) {
    const { data } = await api.post('/api/auth/register', payload)
    return data
  },

  /** Tell the backend to expire the cookie. */
  async logout() {
    const { data } = await api.post('/api/auth/logout')
    return data
  },

  /**
   * Restore session on page load. Succeeds if the HTTP-only cookie
   * is still valid; throws 401 otherwise.
   */
  async getMe() {
    const { data } = await api.get('/api/auth/me')
    return data
  },
}
