
import { useEffect, useState } from 'react'
import * as api from '../api.js'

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

        const departmentStats = departments.map((department) => ({
          ...department,
          studentCount: students.filter(
            (student) => String(student.department_id) === String(department.id)
          ).length,
        }))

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

  if (loading) return <div className="dashboard-message">Loading dashboard...</div>

  if (error) {
    return (
      <div className="dashboard-message">
        <p>Could not load dashboard: {error}</p>
        <button type="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    )
  }

  const stats = [
    { label: 'Students', value: data.students.length, icon: '👩‍🎓' },
    { label: 'Departments', value: data.departments.length, icon: '🏛️' },
    { label: 'Courses', value: data.courses.length, icon: '📚' },
    { label: 'Doctors', value: data.doctors.length, icon: '👨‍🏫' },
    { label: 'Teaching assistants', value: data.assistants.length, icon: '🧑‍💻' },
    { label: 'Enrollments', value: data.enrollmentCount, icon: '📝' },
  ]

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h2>Dashboard</h2>
          <p className="sub">Overview of your university services.</p>
        </div>
      </header>

      <section className="dashboard-stats" aria-label="University statistics">
        {stats.map((stat) => (
          <article className="dashboard-card" key={stat.label}>
            <span className="dashboard-icon" aria-hidden="true">{stat.icon}</span>
            <div>
              <p>{stat.label}</p>
              <strong>{stat.value}</strong>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-lower">
        <article className="dashboard-panel">
          <h3>Students by department</h3>
          {data.departmentStats.length === 0 ? (
            <p className="sub">No departments available.</p>
          ) : (
            data.departmentStats.map((department) => {
              const percentage = data.students.length
                ? (department.studentCount / data.students.length) * 100
                : 0

              return (
                <div className="department-stat" key={department.id}>
                  <div className="department-stat-label">
                    <span>{department.name}</span>
                    <strong>{department.studentCount}</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })
          )}
        </article>

        <article className="dashboard-panel gpa-panel">
          <h3>Academic overview</h3>
          <p className="sub">Average student GPA</p>
          <strong className="average-gpa">
            {data.averageGpa === null ? '—' : data.averageGpa.toFixed(2)}
          </strong>
          <p className="sub">Based on {data.students.length} student records</p>
        </article>
      </section>

      <section className="dashboard-panel">
        <h3>Quick access</h3>
        <div className="quick-links">
          {[
            ['students', 'Manage students'],
            ['courses', 'Manage courses'],
            ['departments', 'Manage departments'],
            ['enrollments', 'Manage enrollments'],
          ].map(([route, label]) => (
            <a href={`#${route}`} key={route}>{label} →</a>
          ))}
        </div>
      </section>
    </div>
  )
}
