import { useEffect, useState } from 'react'
import * as api from '../api.js'
import '../Dashboard.css'

export default function Dashboard({ connKey }) {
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

        const [
          students,
          departments,
          doctors,
          courses,
          assistants,
        ] = results

        const enrollmentResults = await Promise.all(
          students.map((student) => api.studentCourses(student.id))
        )

        const enrollmentCount = enrollmentResults.reduce(
          (total, courses) => total + courses.length,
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
          .sort((a, b) => b.studentCount - a.studentCount) // ترتيب الأقسام من الأكبر للأصغر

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
        if (active) setError(err.message || 'Could not load dashboard data.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [connKey])

  // حالة التحميل (Skeleton UI)
  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-header">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-subtitle" />
        </div>
        <div className="dashboard-stats">
          {[...Array(6)].map((_, i) => (
            <div className="dashboard-card skeleton-card" key={i} />
          ))}
        </div>
        <div className="dashboard-lower">
          <div className="dashboard-panel skeleton-panel" />
          <div className="dashboard-panel skeleton-panel" />
        </div>
      </div>
    )
  }

  // حالة الخطأ
  if (error) {
    return (
      <div className="dashboard-error-container">
        <div className="dashboard-error-card">
          <span className="error-icon">⚠️</span>
          <h3>Something went wrong</h3>
          <p>{error}</p>
          <button
            type="button"
            className="btn-retry"
            onClick={() => window.location.reload()}
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  const stats = [
    { label: 'Students', value: data.students.length, icon: '👩‍🎓', color: 'blue' },
    { label: 'Departments', value: data.departments.length, icon: '🏛️', color: 'purple' },
    { label: 'Courses', value: data.courses.length, icon: '📚', color: 'emerald' },
    { label: 'Doctors', value: data.doctors.length, icon: '👨‍🏫', color: 'amber' },
    { label: 'Teaching Assistants', value: data.assistants.length, icon: '🧑‍💻', color: 'cyan' },
    { label: 'Enrollments', value: data.enrollmentCount, icon: '📝', color: 'rose' },
  ]

  // حساب النسبة المئوية للـ GPA من 4.0 لرسم الدائرة
  const gpaPercentage = data.averageGpa !== null
    ? Math.min((data.averageGpa / 4.0) * 100, 100)
    : 0

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h2>University Overview</h2>
          <p className="sub">Real-time metrics and academic performance across your institution.</p>
        </div>
        <div className="header-badge">
          <span className="status-dot" /> Live System
        </div>
      </header>

      {/* البطاقات الإحصائية */}
      <section className="dashboard-stats" aria-label="University statistics">
        {stats.map((stat) => (
          <article className={`dashboard-card card-${stat.color}`} key={stat.label}>
            <div className={`dashboard-icon icon-${stat.color}`} aria-hidden="true">
              {stat.icon}
            </div>
            <div className="stat-info">
              <p className="stat-label">{stat.label}</p>
              <strong className="stat-value">{stat.value.toLocaleString()}</strong>
            </div>
          </article>
        ))}
      </section>

      {/* القسم الأوسط: توزيع الطلاب ومتوسط الـ GPA */}
      <section className="dashboard-lower">
        <article className="dashboard-panel">
          <div className="panel-header">
            <h3>Students by Department</h3>
            <span className="panel-badge">{data.departments.length} Departments</span>
          </div>

          {data.departmentStats.length === 0 ? (
            <div className="empty-state">No departments available yet.</div>
          ) : (
            <div className="department-list">
              {data.departmentStats.map((department) => {
                const percentage = data.students.length
                  ? (department.studentCount / data.students.length) * 100
                  : 0

                return (
                  <div className="department-stat" key={department.id}>
                    <div className="department-stat-label">
                      <span className="dept-name">{department.name}</span>
                      <div className="dept-numbers">
                        <strong>{department.studentCount}</strong>
                        <span className="dept-percent">({percentage.toFixed(1)}%)</span>
                      </div>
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

        <article className="dashboard-panel gpa-panel">
          <div className="panel-header">
            <h3>Academic Overview</h3>
          </div>

          <div className="gpa-ring-container">
            <div
              className="gpa-ring"
              style={{
                background: `conic-gradient(#4f46e5 ${gpaPercentage * 3.6}deg, #e2e8f0 0deg)`,
              }}
            >
              <div className="gpa-ring-inner">
                <strong className="average-gpa">
                  {data.averageGpa === null ? '—' : data.averageGpa.toFixed(2)}
                </strong>
                <span className="gpa-scale">out of 4.00</span>
              </div>
            </div>
          </div>

          <div className="gpa-footer">
            <p className="sub">
              Calculated from <strong>{data.students.length}</strong> active student records
            </p>
          </div>
        </article>
      </section>

      {/* قسم الوصول السريع */}
      <section className="dashboard-panel">
        <div className="panel-header">
          <h3>Quick Management</h3>
        </div>
        <div className="quick-links">
          {[
            { route: 'students', label: 'Manage Students', desc: 'Add, edit, or view profiles', icon: '🎓' },
            { route: 'courses', label: 'Manage Courses', desc: 'Curriculum & credit hours', icon: '📖' },
            { route: 'departments', label: 'Departments', desc: 'Academic faculties & heads', icon: '🏢' },
            { route: 'enrollments', label: 'Enrollments', desc: 'Course registrations', icon: '📋' },
          ].map((item) => (
            <a href={`#${item.route}`} className="quick-link-card" key={item.route}>
              <span className="quick-link-icon">{item.icon}</span>
              <div className="quick-link-text">
                <strong>{item.label}</strong>
                <span>{item.desc}</span>
              </div>
              <span className="quick-link-arrow">→</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}