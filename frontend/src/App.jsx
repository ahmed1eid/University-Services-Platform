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

export default function App() {
  const { user, loading, logout, can, canAll } = useAuth()
  const [page, setPage] = useState(currentPage)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const connKey = useState(0)[0]
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    const onHash = () => {
      setPage(currentPage())
      setDrawerOpen(false)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  useEffect(() => {
    if (!drawerOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  const visibleRoutes = useMemo(
    () => (user ? ROUTES.filter((route) => canAccessRoute(route, can, canAll)) : []),
    [user, can, canAll],
  )

  const effectivePage = visibleRoutes.includes(page) ? page : visibleRoutes[0] || null

  useEffect(() => {
    if (!user || !effectivePage) return
    if (window.location.hash.slice(1) !== effectivePage) {
      window.history.replaceState(null, '', `#${effectivePage}`)
    }
  }, [user, effectivePage])

  const notify = useCallback((msg, isErr = false) => {
    setToast({ msg, isErr })
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 3500)
  }, [])

  if (loading) {
    return (
      <div className="boot-screen">
        <div className="brand-mark">
          <Icon name="shield" size={26} />
        </div>
        <span className="spinner" aria-hidden="true" />
        <p>جاري التحقق من الجلسة...</p>
      </div>
    )
  }

  if (!user) {
    return <LoginPage />
  }

  const pageKey = `${effectivePage}-${connKey}`
  const toastClass = toast ? `show${toast.isErr ? ' err' : ''}` : ''

  return (
    <div className="app">

      <aside className={`side${drawerOpen ? ' open' : ''}`} aria-label="القائمة الجانبية">
        <div className="side-brand">
          <span className="brand-mark">
            <Icon name="shield" size={22} />
          </span>
          <div className="brand-text">
            <strong>Campus Desk</strong>
            <span>منصة الخدمات الجامعية</span>
          </div>
          <button
            type="button"
            className="icon-btn side-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="إغلاق القائمة"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav aria-label="أقسام المنصة" id="nav">
          <span className="nav-label">القائمة الرئيسية</span>
          {visibleRoutes.map((route) => (
            <a
              key={route}
              href={`#${route}`}
              aria-current={route === effectivePage ? 'page' : undefined}
              onClick={() => setDrawerOpen(false)}
            >
              <span className="nav-ico" aria-hidden="true">
                <Icon name={route} size={18} />
              </span>
              <span>{NAMES[route]}</span>
            </a>
          ))}
        </nav>

        <div className="side-user">
          <div className="side-user-info">
            <span className="avatar" aria-hidden="true">
              {initials(user.full_name)}
            </span>
            <div className="side-user-text">
              <strong title={user.full_name}>{user.full_name}</strong>
              <span className="email" dir="ltr" title={user.email}>
                {user.email}
              </span>
            </div>
          </div>

          <div className="roles">
            {user.roles?.length ? (
              user.roles.map((role) => (
                <span className="chip" key={role.id ?? role.name}>
                  {role.name}
                </span>
              ))
            ) : (
              <span className="chip">بدون دور</span>
            )}
          </div>

          <button type="button" className="logout-btn" onClick={() => logout()}>
            <Icon name="logout" size={16} />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {drawerOpen && (
        <div
          className="side-backdrop"
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <div className="main-wrap">
        <header className="topbar">
          <button
            type="button"
            className="menu-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="فتح القائمة"
            aria-expanded={drawerOpen}
          >
            <Icon name="menu" size={21} />
          </button>
          <span className="topbar-title">
            {effectivePage ? NAMES[effectivePage] : 'Campus Desk'}
          </span>
          <span className="avatar avatar-sm" title={user.full_name} aria-hidden="true">
            {initials(user.full_name)}
          </span>
        </header>

        <main tabIndex={-1}>
          {!effectivePage ? (
            <div className="state-box">
              <span className="state-icon">
                <Icon name="lock" size={22} />
              </span>
              <strong>مفيش صلاحيات عرض متاحة</strong>
              <span>حسابك مش متفعّل عليه أي صلاحيات للعرض حالياً. كلّم الأدمن يضيفلك دور وصلاحيات.</span>
            </div>
          ) : effectivePage === 'dashboard' ? (
            <Dashboard key={pageKey} connKey={connKey} />
          ) : effectivePage === 'enrollments' ? (
            <EnrollmentsPage key={pageKey} notify={notify} />
          ) : effectivePage === ADMIN_ROUTE ? (
            <AdminPage key={pageKey} notify={notify} />
          ) : (
            <ResourcePage key={pageKey} name={effectivePage} notify={notify} />
          )}
        </main>
      </div>

      <div id="toast" role="status" aria-live="polite" className={toastClass}>
        {toast && (
          <>
            <Icon name={toast.isErr ? 'alert' : 'check'} size={17} />
            <span>{toast.msg}</span>
          </>
        )}
      </div>
    </div>
  )
}

