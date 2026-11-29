
import { useEffect, useState } from 'react'
import * as api from '../api.js'

const display = (value) =>
  value == null || value === '' ? '—' : String(value)

const formatDate = (value) => {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)

  return date.toLocaleDateString()
}

export default function StudentDetails({ student, departmentName, onClose }) {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadCourses = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await api.studentCourses(Number(student.id))
        if (active) setCourses(Array.isArray(data) ? data : [])
      } catch (err) {
        if (active) setError(err.message || 'Could not load student courses.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadCourses()

    return () => {
      active = false
    }
  }, [student.id])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="details-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="details-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-details-title"
      >
        <div className="details-header">
          <div>
            <h3 id="student-details-title">Student Details</h3>
            <p className="sub">Complete academic information</p>
          </div>

          <button
            type="button"
            className="details-close"
            onClick={onClose}
            aria-label="Close student details"
          >
            ×
          </button>
        </div>

        <div className="details-section">
          <h4>Personal Information</h4>

          <div className="details-grid">
            <div className="details-item">
              <span>Full name</span>
              <strong>{display(student.full_name)}</strong>
            </div>

            <div className="details-item">
              <span>Student code</span>
              <strong>{display(student.student_code)}</strong>
            </div>

            <div className="details-item">
              <span>Email</span>
              <strong>{display(student.email)}</strong>
            </div>

            <div className="details-item">
              <span>Department</span>
              <strong>{display(departmentName)}</strong>
            </div>
          </div>
        </div>

        <div className="details-section">
          <h4>Academic Information</h4>

          <div className="details-grid">
            <div className="details-item">
              <span>Level</span>
              <strong>{display(student.level)}</strong>
            </div>

            <div className="details-item">
              <span>GPA</span>
              <strong>
                {student.gpa == null ? '—' : Number(student.gpa).toFixed(2)}
              </strong>
            </div>

            <div className="details-item">
              <span>Total GPA</span>
              <strong>
                {student.total_gpa == null
                  ? '—'
                  : Number(student.total_gpa).toFixed(2)}
              </strong>
            </div>
          </div>
        </div>

        <div className="details-section">
          <h4>Enrolled Courses</h4>

          {loading ? (
            <p className="details-message">Loading courses...</p>
          ) : error ? (
            <p className="details-error">{error}</p>
          ) : courses.length === 0 ? (
            <p className="details-message">
              This student is not enrolled in any courses yet.
            </p>
          ) : (
            <div className="wrap">
              <table>
                <thead>
                  <tr>
                    <th>Course code</th>
                    <th>Course name</th>
                    <th>Level</th>
                    <th>Enrolled on</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id}>
                      <td>{display(course.code)}</td>
                      <td>{display(course.name)}</td>
                      <td>{display(course.level)}</td>
                      <td>{formatDate(course.enrolled_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="details-footer">
          <button type="button" className="primary" onClick={onClose}>
            Close
          </button>
        </div>
      </section>
    </div>
  )
}
