import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ROUTES, NAMES, ADMIN_ROUTE } from './schema.js'
import ResourcePage from './components/ResourcePage.jsx'
import EnrollmentsPage from './components/EnrollmentsPage.jsx'
import Dashboard from './components/Dashboard.jsx'
import AdminPage from './components/AdminPage.jsx'
import LoginPage from './components/LoginPage.jsx'
import Icon from './components/Icons.jsx'
import { useAuth } from './context/AuthContext.jsx'

const DASHBOARD_PERMISSIONS = [
  'students:read',
  'departments:read',
  'doctors:read',
  'courses:read',
  'teaching-assistants:read',
]

const ENROLLMENTS_PERMISSIONS = ['enrollments:read', 'students:read', 'courses:read']

const ADMIN_PERMISSIONS = ['users:read', 'roles:read', 'permissions:read']

const canAccessRoute = (route, can, canAll) => {
  if (route === ADMIN_ROUTE) return can(ADMIN_PERMISSIONS)
  if (route === 'dashboard') return canAll(DASHBOARD_PERMISSIONS)
  if (route === 'enrollments') return canAll(ENROLLMENTS_PERMISSIONS)
  return can(`${route}:read`)
}

const currentPage = () => {
  if (typeof window === 'undefined') return 'departments'
  const h = window.location.hash.slice(1)
  return ROUTES.includes(h) ? h : 'departments'
}

const initials = (name) => {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return '؟'
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}
