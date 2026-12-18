import { useEffect, useState } from 'react'
import * as api from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from './Icons.jsx'
import '../Dashboard.css'

const QUICK_LINKS = [
  {
    route: 'students',
    title: 'إدارة الطلاب',
    desc: 'إضافة وتعديل وعرض الملفات',
    icon: 'students',
    requires: ['students:read'],
  },
  {
    route: 'courses',
    title: 'إدارة المقررات',
    desc: 'المناهج والمستويات الدراسية',
    icon: 'courses',
    requires: ['courses:read'],
  },
  {
    route: 'departments',
    title: 'الأقسام',
    desc: 'الأقسام الأكاديمية بالكلية',
    icon: 'departments',
    requires: ['departments:read'],
  },
  {
    route: 'enrollments',
    title: 'التسجيلات',
    desc: 'تسجيل الطلاب في المقررات',
    icon: 'enrollments',
    requires: ['enrollments:read', 'students:read', 'courses:read'],
  },
  {
    route: 'doctors',
    title: 'أعضاء هيئة التدريس',
    desc: 'الدكاترة وأقسامهم',
    icon: 'doctors',
    requires: ['doctors:read'],
  },
  {
    route: 'teaching-assistants',
    title: 'المساعدون التدريسيون',
    desc: 'المساعدون والمقررات',
    icon: 'teaching-assistants',
    requires: ['teaching-assistants:read'],
  },
]

export default function Dashboard({ connKey }) {
  const { canAll } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const resources = [
          'students',
          'departments',
          'doctors',
          'courses',
          'teaching-assistants',
        ]

        const results = await Promise.all(
          resources.map((resource) => api.list(resource))
        )

        const [students, departments, doctors, courses, assistants] = results

        const enrollmentResults = await Promise.all(
          students.map((student) => api.studentCourses(student.id))
        )

        const enrollmentCount = enrollmentResults.reduce(
          (total, studentCourses) => total + studentCourses.length,
          0
        )

        const validGpas = students
          .map((student) => Number(student.gpa))
          .filter((gpa) => Number.isFinite(gpa) && gpa >= 0)

        const averageGpa = validGpas.length
          ? validGpas.reduce((sum, gpa) => sum + gpa, 0) / validGpas.length
          : null

        const departmentStats = departments
          .map((department) => ({
            ...department,
            studentCount: students.filter(
              (student) => String(student.department_id) === String(department.id)
            ).length,
          }))
          .sort((a, b) => b.studentCount - a.studentCount)

        if (active) {
          setData({
            students,
            departments,
            doctors,
            courses,
            assistants,
            enrollmentCount,
            averageGpa,
            departmentStats,
          })
        }
      } catch (err) {
        if (active) setError(err.message || 'تعذر تحميل بيانات اللوحة.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [connKey])

  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-header">
          <div>
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-subtitle" />
          </div>
        </div>
        <div className="stats-grid" aria-hidden="true">
          {[...Array(6)].map((_, index) => (
            <div className="stat-card skeleton-card skeleton" key={index} />
          ))}
        </div>
        <div className="dashboard-grid" aria-hidden="true">
          <div className="panel skeleton skeleton-panel" />
          <div className="panel skeleton skeleton-panel" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <div className="state-box">
          <span className="state-icon">
            <Icon name="alert" size={22} />
          </span>
          <strong>حصل خطأ أثناء تحميل البيانات</strong>
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            <Icon name="refresh" size={17} />
            حاول تاني
          </button>
        </div>
      </div>
    )
  }

  const stats = [
    {
      label: 'الطلاب',
      value: data.students.length,
      icon: 'students',
      tone: 'indigo',
    },
    {
      label: 'الأقسام',
      value: data.departments.length,
      icon: 'departments',
      tone: 'violet',
    },
    {
      label: 'المقررات',
      value: data.courses.length,
      icon: 'courses',
      tone: 'emerald',
    },
    {
      label: 'أعضاء هيئة التدريس',
      value: data.doctors.length,
      icon: 'doctors',
      tone: 'amber',
    },
    {
      label: 'المساعدون التدريسيون',
      value: data.assistants.length,
      icon: 'teaching-assistants',
      tone: 'cyan',
    },
    {
      label: 'التسجيلات',
      value: data.enrollmentCount,
      icon: 'enrollments',
      tone: 'rose',
    },
  ]

  const gpaPercentage =
    data.averageGpa !== null ? Math.min((data.averageGpa / 4.0) * 100, 100) : 0

  const quickLinks = QUICK_LINKS.filter((link) => canAll(link.requires))

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h2>نظرة عامة على الجامعة</h2>
          <p className="page-sub">
            متابعة مباشرة لأهم مؤشرات الجامعة والأداء الأكاديمي.
          </p>
        </div>
        <span className="live-badge">
          <span className="status-dot" aria-hidden="true" />
          النظام يعمل
        </span>
      </header>

      <section className="stats-grid" aria-label="إحصائيات الجامعة">
        {stats.map((stat) => (
          <article className={`stat-card tone-${stat.tone}`} key={stat.label}>
            <span className="stat-icon" aria-hidden="true">
              <Icon name={stat.icon} size={21} />
            </span>
            <div className="stat-info">
              <span className="stat-label" title={stat.label}>
                {stat.label}
              </span>
              <strong className="stat-value">
                {stat.value.toLocaleString('en-US')}
              </strong>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel-head">
            <h3>
              <Icon name="departments" size={18} />
              الطلاب حسب القسم
            </h3>
            <span className="panel-badge">{data.departments.length} أقسام</span>
          </div>

          {data.departmentStats.length === 0 ? (
            <div className="panel-empty">مفيش أقسام متاحة لعرضها لسه.</div>
          ) : (
            <div className="dept-list">
              {data.departmentStats.map((department) => {
                const percentage = data.students.length
                  ? (department.studentCount / data.students.length) * 100
                  : 0

                return (
                  <div className="dept-row" key={department.id}>
                    <div className="dept-row-head">
                      <span className="dept-name">{department.name}</span>
                      <span className="dept-numbers">
                        <strong>{department.studentCount}</strong>
                        <span>({percentage.toFixed(1)}%)</span>
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </article>

        <article className="panel gpa-panel">
          <div className="panel-head">
            <h3>
              <Icon name="courses" size={18} />
              النظرة الأكاديمية
            </h3>
          </div>

          <div className="gpa-ring-wrap">
            <div
              className="gpa-ring"
              style={{
                background: `conic-gradient(var(--primary) ${
                  gpaPercentage * 3.6
                }deg, var(--ring-track) 0deg)`,
              }}
              role="img"
              aria-label={`متوسط المعدل التراكمي ${
                data.averageGpa === null ? 'غير متاح' : data.averageGpa.toFixed(2)
              } من 4.00`}
            >
              <div className="gpa-ring-inner">
                <strong className="average-gpa">
                  {data.averageGpa === null ? '—' : data.averageGpa.toFixed(2)}
                </strong>
                <span className="gpa-scale">من 4.00</span>
              </div>
            </div>
          </div>

          <p className="gpa-note">
            متوسط المعدل التراكمي محسوب من <strong>{data.students.length}</strong>{' '}
            طالب.
          </p>
        </article>
      </section>

      {quickLinks.length > 0 && (
        <section className="panel">
          <div className="panel-head">
            <h3>
              <Icon name="dashboard" size={18} />
              وصول سريع
            </h3>
          </div>
          <div className="quick-grid">
            {quickLinks.map((item) => (
              <a href={`#${item.route}`} className="quick-card" key={item.route}>
                <span className="quick-icon" aria-hidden="true">
                  <Icon name={item.icon} size={19} />
                </span>
                <span className="quick-text">
                  <strong>{item.title}</strong>
                  <span>{item.desc}</span>
                </span>
                <Icon name="arrow-left" size={17} className="quick-arrow" />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
