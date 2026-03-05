import { createContext, useContext, useState, useCallback } from 'react'
import { authApi } from '../lib/api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('kst-user')
      return stored ? JSON.parse(stored) : null
    } catch { return null }
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const login = useCallback(async (username, password) => {
    setLoading(true)
    setError(null)
    try {
      const data = await authApi.login(username, password)
      localStorage.setItem('kst-access', data.access)
      localStorage.setItem('kst-refresh', data.refresh)
      const me = await authApi.me()
      setUser(me)
      localStorage.setItem('kst-user', JSON.stringify(me))
      return { ok: true }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Login failed. Check credentials.'
      setError(msg)
      return { ok: false, error: msg }
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try { await authApi.logout() } catch (_) {}
    localStorage.removeItem('kst-access')
    localStorage.removeItem('kst-refresh')
    localStorage.removeItem('kst-user')
    setUser(null)
  }, [])

  /**
   * Returns true if the current user has the given permission codename.
   * Superusers (permissions: ["*"]) always return true.
   */
  const hasPermission = useCallback((codename) => {
    if (!user) return false
    const perms = user.permissions ?? []
    if (perms.includes('*')) return true   // superuser wildcard
    return perms.includes(codename)
  }, [user])

  const isAuthenticated = !!user

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, isAuthenticated, hasPermission }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
