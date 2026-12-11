import { createContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/authService'

export const AuthContext = createContext(null)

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
 */
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // ── Restore session on mount ──────────────────────────────────────
  useEffect(() => {
    authService
      .getMe()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  // ── Auth actions ──────────────────────────────────────────────────

  /**
   * login – calls POST /api/auth/login.
   * Backend sets the HTTP-only cookie; we store the returned user object.
   */
  const login = useCallback(async (email, password, rememberMe = false) => {
    const data = await authService.login({ email, password, rememberMe })
    setUser(data.user)
    return data
  }, [])

  /**
   * register – calls POST /api/auth/register.
   * Does NOT log the user in automatically; they are redirected to /login.
   */
  const register = useCallback(async (payload) => {
    return authService.register(payload)
  }, [])

  /**
   * logout – calls POST /api/auth/logout so the backend expires the cookie,
   * then clears local user state.
   */
  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      setUser(null)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
