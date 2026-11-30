import { useEffect, useRef, useState } from 'react'
import { ROUTES, NAMES } from './schema.js'
import ResourcePage from './components/ResourcePage.jsx'
import EnrollmentsPage from './components/EnrollmentsPage.jsx'
import Dashboard from './components/Dashboard.jsx'

const currentPage = () => {
  if (typeof window === 'undefined') return 'departments'
  const h = window.location.hash.slice(1)
  return ROUTES.includes(h) ? h : 'departments'
}

export default function App() {
  const [page, setPage] = useState(currentPage)
  const connKey = useState(0)[0]
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    const onHash = () => setPage(currentPage())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const notify = (msg, isErr = false) => {
    setToast({ msg, isErr })
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 3500)
  }


  const pageKey = `${page}-${connKey}`
  const toastClass = toast ? `show${toast.isErr ? ' err' : ''}` : ''

  return (
    <div className="app">
      <aside className="side">
        <h1>Campus Desk</h1>
        <nav aria-label="Sections" id="nav">
          {ROUTES.map((r) => (
            <a
              key={r}
              href={`#${r}`}
              aria-current={r === page ? 'page' : undefined}
            >
              {NAMES[r]}
            </a>
          ))}
        </nav>
      </aside>
      <main tabIndex={-1}>
        {page === 'dashboard' ? (
          <Dashboard key={pageKey} connKey={connKey} />
        ) : page === 'enrollments' ? (
          <EnrollmentsPage key={pageKey} notify={notify} />
        ) : (
          <ResourcePage key={pageKey} name={page} notify={notify} />
        )}
      </main>
      <div id="toast" role="status" aria-live="polite" className={toastClass}>
        {toast?.msg ?? ''}
      </div>
    </div>
  )
}