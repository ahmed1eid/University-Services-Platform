const STORAGE_KEY = 'uni_api_base'

export function getBase() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return saved.trim().replace(/\/$/, '')
  } catch {
    // localStorage is unavailable in restricted browser contexts.
  }

  const envBase = import.meta.env?.VITE_API_BASE_URL || import.meta.env?.VITE_API_URL || ''
  return String(envBase).trim().replace(/\/$/, '')
}

export function setBase(value) {
  const normalized = String(value || '').trim().replace(/\/$/, '')
  try {
    if (normalized) localStorage.setItem(STORAGE_KEY, normalized)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // The live fallback remains usable even if localStorage is unavailable.
  }
}

export const isMock = () => !getBase()

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null
  }
}

async function http(method, path, body) {
  const base = getBase()
  const response = await fetch(base + path, {
    method,
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const payload = await response.json()
      message = payload.error || payload.message || message
    } catch {
      // Preserve the status-based message when the response has no JSON body.
    }

    if (response.status === 401 && path !== '/api/auth/login') {
      unauthorizedHandler?.()
    }

    if (response.status === 409 && !path.startsWith('/api/auth/')) {
      message = 'This value already exists. Code, email, and student code values must be unique.'
    }
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) return null
  const text = await response.text()
  return text ? JSON.parse(text) : null
}

function queryString(params = {}) {
  const entries = Object.entries(params).filter(([, value]) => value !== '' && value != null)
  if (!entries.length) return ''
  return '?' + new URLSearchParams(entries.map(([key, value]) => [key, String(value)]))
}
