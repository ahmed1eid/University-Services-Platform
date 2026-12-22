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

// ---------- Mock data ----------
const MOCK_ACTIONS = {
  enrollments: ['read', 'create', 'delete'],
}
const MOCK_RESOURCES = [
  'departments',
  'doctors',
  'courses',
  'teaching-assistants',
  'students',
  'enrollments',
  'users',
  'roles',
  'permissions',
]
const mockPermissions = MOCK_RESOURCES.flatMap((resource) =>
  (MOCK_ACTIONS[resource] || ['read', 'create', 'update', 'delete']).map((action) => ({
    id: 0,
    code: `${resource}:${action}`,
    description: `${action} ${resource}`,
    created_at: '2026-01-01',
  }))
).map((permission, index) => ({ ...permission, id: index + 1 }))
const mockAdminRole = {
  id: 1,
  name: 'admin',
  description: 'System administrator',
  is_system: true,
  created_at: '2026-01-01',
  permissions: mockPermissions,
}
const mockAdminUser = {
  id: 1,
  full_name: 'System Administrator',
  email: 'admin@university.edu',
  is_active: true,
  created_at: '2026-01-01',
  roles: [{ id: 1, name: 'admin' }],
}
let mockSession = null

const db = {
  users: [mockAdminUser],
  roles: [mockAdminRole],
  permissions: mockPermissions,
  departments: [
    { id: 1, name: 'Computer Science', code: 'CS' },
    { id: 2, name: 'Information Systems', code: 'IS' },
  ],
  doctors: [
    { id: 1, full_name: 'Dr. Ahmed Hassan', email: 'ahmed.hassan@uni.edu', department_id: 1 },
    { id: 2, full_name: 'Dr. Mona Ali', email: 'mona.ali@uni.edu', department_id: 2 },
  ],
  courses: [
    { id: 1, name: 'Data Structures', code: 'CS201', level: 2, department_id: 1, doctor_id: 1 },
    { id: 2, name: 'Databases', code: 'IS301', level: 3, department_id: 2, doctor_id: 2 },
  ],
  'teaching-assistants': [
    { id: 1, full_name: 'Omar Khaled', email: 'omar.k@uni.edu', course_id: 1 },
  ],
  students: [
    { id: 1, full_name: 'Sara Mahmoud', student_code: '2023001', email: 'sara@uni.edu', level: 2, gpa: 3.45, total_gpa: 3.3, department_id: 1 },
    { id: 2, full_name: 'Youssef Adel', student_code: '2023002', email: 'youssef@uni.edu', level: 3, gpa: 3.1, total_gpa: 3.0, department_id: 2 },
  ],
}

let enrollments = [{ student_id: 1, course_id: 1, enrolled_at: '2026-09-20' }]
let nextId = 100

const UNIQUE = {
  users: ['email'],
  departments: ['code'],
  doctors: ['email'],
  courses: ['code'],
  'teaching-assistants': ['email'],
  students: ['email', 'student_code'],
}

const snake = (s) => s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase())
const wait = (v) => new Promise((r) => setTimeout(() => r(structuredClone(v)), 120))
const clash = (r, data, id) =>
  (UNIQUE[r] || []).some((k) => db[r].some((x) => x.id !== id && data[k] != null && x[k] === data[k]))
const conflict = () =>
  new ApiError(409, 'This value already exists. Code, email, and student code values must be unique.')
// ---------- Authentication ----------
export async function login(email, password) {
  if (!isMock()) return http('POST', '/api/auth/login', { email, password })

  if (
    String(email || '').trim().toLowerCase() === mockAdminUser.email &&
    password === 'Admin@12345'
  ) {
    mockSession = { ...mockAdminUser, permissions: mockPermissions.map((p) => p.code) }
    return wait(mockSession)
  }

  throw new ApiError(401, 'Invalid email or password.')
}

export async function logout() {
  if (!isMock()) return http('POST', '/api/auth/logout')
  mockSession = null
  return wait(null)
}

export async function me() {
  if (!isMock()) return http('GET', '/api/auth/me')
  if (!mockSession) throw new ApiError(401, 'Authentication required. Please sign in.')
  return wait(mockSession)
}

// ---------- Public functions ----------
export async function list(resource, params = {}) {
  if (!isMock()) return http('GET', `/api/${resource}${queryString(params)}`)
  let rows = db[resource] || []
  for (const [k, v] of Object.entries(params)) {
    if (v === '' || v == null) continue
    if (k === 'search') {
      rows = rows.filter((x) => JSON.stringify(x).toLowerCase().includes(String(v).toLowerCase()))
    } else {
      rows = rows.filter((x) => String(x[snake(k)]) === String(v))
    }
  }
  return wait(rows)
}

export async function get(resource, id) {
  if (!isMock()) return http('GET', `/api/${resource}/${id}`)
  const row = (db[resource] || []).find((x) => String(x.id) === String(id))
  if (!row) throw new ApiError(404, `${resource} (${id}) not found`)
  return wait(row)
}

export async function create(resource, data) {
  if (!isMock()) return http('POST', `/api/${resource}`, data)
  if (clash(resource, data)) throw conflict()
  const row = { ...data, id: nextId++ }
  db[resource].push(row)
  return wait(row)
}

export async function update(resource, id, data) {
  if (!isMock()) return http('PATCH', `/api/${resource}/${id}`, data)
  const row = (db[resource] || []).find((x) => String(x.id) === String(id))
  if (!row) throw new ApiError(404, `${resource} (${id}) not found`)
  if (clash(resource, data, row.id)) throw conflict()
  Object.assign(row, data)
  return wait(row)
}

export async function remove(resource, id) {
  if (!isMock()) return http('DELETE', `/api/${resource}/${id}`)
  db[resource] = (db[resource] || []).filter((x) => String(x.id) !== String(id))

  if (resource === 'departments') {
    const cids = db.courses.filter((c) => String(c.department_id) === String(id)).map((c) => c.id)
    db.courses = db.courses.filter((c) => String(c.department_id) !== String(id))
    enrollments = enrollments.filter((e) => !cids.includes(e.course_id))
    db.doctors.forEach((d) => {
      if (String(d.department_id) === String(id)) d.department_id = null
    })
    db.students.forEach((s) => {
      if (String(s.department_id) === String(id)) s.department_id = null
    })
  }
  if (resource === 'doctors') {
    db.courses.forEach((c) => {
      if (String(c.doctor_id) === String(id)) c.doctor_id = null
    })
  }
  if (resource === 'courses') {
    enrollments = enrollments.filter((e) => String(e.course_id) !== String(id))
    db['teaching-assistants'].forEach((t) => {
      if (String(t.course_id) === String(id)) t.course_id = null
    })
  }
  if (resource === 'students') {
    enrollments = enrollments.filter((e) => String(e.student_id) !== String(id))
  }

  return wait(null)
}

export async function studentCourses(studentId) {
  if (!isMock()) return http('GET', `/api/students/${studentId}/courses`)
  const rows = enrollments
    .filter((e) => String(e.student_id) === String(studentId))
    .map((e) => {
      const course = db.courses.find((c) => String(c.id) === String(e.course_id))
      return course ? { ...course, enrolled_at: e.enrolled_at } : null
    })
    .filter(Boolean)
  return wait(rows)
}

export async function courseStudents(courseId) {
  if (!isMock()) return http('GET', `/api/courses/${courseId}/students`)
  const rows = enrollments
    .filter((e) => String(e.course_id) === String(courseId))
    .map((e) => {
      const student = db.students.find((s) => String(s.id) === String(e.student_id))
      return student ? { ...student, enrolled_at: e.enrolled_at } : null
    })
    .filter(Boolean)
  return wait(rows)
}

export async function enroll(studentId, courseId) {
  if (!isMock()) return http('POST', '/api/enrollments', { student_id: studentId, course_id: courseId })
  if (enrollments.some((e) => String(e.student_id) === String(studentId) && String(e.course_id) === String(courseId))) {
    throw conflict()
  }
  enrollments.push({
    student_id: studentId,
    course_id: courseId,
    enrolled_at: new Date().toISOString().slice(0, 10),
  })
  return wait(null)
}

export async function unenroll(studentId, courseId) {
  if (!isMock()) return http('DELETE', `/api/enrollments/${studentId}/${courseId}`)
  enrollments = enrollments.filter(
    (e) => !(String(e.student_id) === String(studentId) && String(e.course_id) === String(courseId))
  )
  return wait(null)
}

