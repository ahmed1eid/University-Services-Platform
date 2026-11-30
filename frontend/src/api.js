const STORAGE_KEY = 'uni_api_base'

export function getBase() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return saved.replace(/\/$/, '')
  } catch {
    // localStorage is unavailable in restricted browser contexts.
  }

  return (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')
}

export function setBase(value) {
  const normalized = value.trim().replace(/\/$/, '')
  try {
    if (normalized) localStorage.setItem(STORAGE_KEY, normalized)
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // The live fallback remains usable even if localStorage is unavailable.
  }
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function http(method, path, body) {
  const base = getBase()
  const response = await fetch(base + path, {
    method,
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

    if (response.status === 409) {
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

export function list(resource, params = {}) {
  return http('GET', `/api/${resource}${queryString(params)}`)
}

export function get(resource, id) {
  return http('GET', `/api/${resource}/${id}`)
}

export function create(resource, data) {
  return http('POST', `/api/${resource}`, data)
}

export function update(resource, id, data) {
  return http('PATCH', `/api/${resource}/${id}`, data)
}

export function remove(resource, id) {
  return http('DELETE', `/api/${resource}/${id}`)
}

export function studentCourses(studentId) {
  return http('GET', `/api/students/${studentId}/courses`)
}

export function courseStudents(courseId) {
  return http('GET', `/api/courses/${courseId}/students`)
}

export function enroll(studentId, courseId) {
  return http('POST', '/api/enrollments', {
    student_id: studentId,
    course_id: courseId,
  })
}

export function unenroll(studentId, courseId) {
  return http('DELETE', `/api/enrollments/${studentId}/${courseId}`)
}
