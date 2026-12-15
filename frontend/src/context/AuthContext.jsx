import { createContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/authService'

export const AuthContext = createContext(null)

const ROLE_KEY = 'yt_active_role'

/**
 * AuthProvider wraps the whole app and owns all authentication state.
 *
 * Key design decisions:
 * - JWT lives only in an HTTP-only cookie set by the backend.
 * - On every page load we call GET /api/auth/me to restore the session
 *   from the cookie. If the cookie is missing/expired the call fails
 *   silently and user stays null (logged-out state).
 * - `loading` is true until that initial check finishes so that
 *   ProtectedRoute never flickers to /login before the check completes.
 * - `activeRole` lets an admin preview the student experience without
 *   losing their admin session. Only admins can switch roles.
 */
export function AuthProvider({ children }) {
  const [user, setUser]             = useState(null)
  const [loading, setLoading]       = useState(true)
  const [activeRole, setActiveRole] = useState(
    () => localStorage.getItem(ROLE_KEY) || null
  )

  // ── Restore session on mount ──────────────────────────────────────
  useEffect(() => {
    authService
      .getMe()
      .then((data) => {
        setUser(data.user)
        // If stored role doesn't match a real admin, clear it
        if (data.user?.role !== 'admin') {
          localStorage.removeItem(ROLE_KEY)
          setActiveRole(null)
        }
      })
      .catch(() => {
        setUser(null)
        localStorage.removeItem(ROLE_KEY)
        setActiveRole(null)
      })
      .finally(() => setLoading(false))
  }, [])

  // ── Auth actions ──────────────────────────────────────────────────

  const login = useCallback(async (email, password, rememberMe = false) => {
    const data = await authService.login({ email, password, rememberMe })
    setUser(data.user)
    // Always start in real role after login
    localStorage.removeItem(ROLE_KEY)
    setActiveRole(null)
    return data
  }, [])

  const register = useCallback(async (payload) => {
    return authService.register(payload)
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      setUser(null)
      localStorage.removeItem(ROLE_KEY)
      setActiveRole(null)
    }
  }, [])

  /**
   * switchRole – only callable by admins.
   * Pass 'student' to preview as student, or 'admin' to return to admin view.
   */
  const switchRole = useCallback((role) => {
    if (!user || user.role !== 'admin') return
    if (role === 'admin') {
      localStorage.removeItem(ROLE_KEY)
      setActiveRole(null)
    } else {
      localStorage.setItem(ROLE_KEY, role)
      setActiveRole(role)
    }
  }, [user])

  const refreshUser = useCallback(async () => {
    try {
      const data = await authService.getMe()
      setUser(data.user)
    } catch { /* silent – session may have expired */ }
  }, [])

  // The effective role used by ProtectedRoute and UI: defaults to real role
  const effectiveRole = activeRole ?? user?.role ?? null

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        activeRole: effectiveRole,
        isViewingAsStudent: user?.role === 'admin' && activeRole === 'student',
        login,
        register,
        logout,
        switchRole,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
