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
