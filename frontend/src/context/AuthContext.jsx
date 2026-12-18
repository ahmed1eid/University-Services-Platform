import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as api from '../api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [bootError, setBootError] = useState('')

  const refresh = useCallback(async () => {
    try {
      const current = await api.me()
      setUser(current)
      setBootError('')
      return current
    } catch (error) {
      if (error?.status === 401) {
        setUser(null)
        return null
      }
      setBootError(error?.message || 'تعذر الاتصال بالسيرفر.')
      return null
    }
  }, [])

  useEffect(() => {
    let active = true
    const unsubscribe = api.setUnauthorizedHandler(() => {
      if (active) setUser(null)
    })

    api
      .me()
      .then((current) => {
        if (active) {
          setUser(current)
          setBootError('')
        }
      })
      .catch((error) => {
        if (!active) return
        if (error?.status !== 401) {
          setBootError(error?.message || 'تعذر الاتصال بالسيرفر.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const current = await api.login(email, password)
    setUser(current)
    setBootError('')
    return current
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.logout()
    } catch {
      // The local session is cleared even if the server session already expired.
    }
    setUser(null)
  }, [])

  const can = useCallback(
    (permission) => {
      if (!user) return false
      if (user.roles?.some((role) => role.name === 'admin')) return true
      const required = Array.isArray(permission) ? permission : [permission]
      const granted = user.permissions || []
      return required.some((code) => granted.includes(code))
    },
    [user],
  )

  const canAll = useCallback(
    (permissions) => {
      if (!user) return false
      if (user.roles?.some((role) => role.name === 'admin')) return true
      const granted = user.permissions || []
      return permissions.every((code) => granted.includes(code))
    },
    [user],
  )

  const value = useMemo(
    () => ({ user, loading, bootError, login, logout, refresh, can, canAll }),
    [user, loading, bootError, login, logout, refresh, can, canAll],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return context
}
