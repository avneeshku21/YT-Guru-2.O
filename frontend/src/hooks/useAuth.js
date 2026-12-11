import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

/**
 * useAuth – consume authentication state and actions anywhere in the tree.
 *
 * Returns: { user, loading, isAuthenticated, login, register, logout }
 *
 * Must be used inside <AuthProvider>.
 */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return context
}
