import { useEffect, useState } from 'react'
import * as api from '../api.js'
import Icon from './Icons.jsx'

const display = (value) => (value == null || value === '' ? '—' : String(value))

const formatDate = (value) => {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)

  return date.toLocaleDateString('ar-EG')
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
        if (active) setError(err.message || 'تعذر تحميل مقررات الطالب.')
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
          <div className="modal-title">
            <span className="modal-icon" aria-hidden="true">
              <Icon name="user" size={19} />
            </span>
            <div>
              <h3 id="student-details-title">بيانات الطالب</h3>
              <p className="page-sub">كل المعلومات الأكاديمية للطالب.</p>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn details-close"
            onClick={onClose}
            aria-label="إغلاق بيانات الطالب"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="details-section">
          <h4>
            <Icon name="user" size={15} />
            البيانات الشخصية
          </h4>

          <div className="details-grid">
            <div className="details-item">
              <span>الاسم بالكامل</span>
              <strong>{display(student.full_name)}</strong>
            </div>

            <div className="details-item">
              <span>كود الطالب</span>
              <strong>{display(student.student_code)}</strong>
            </div>

            <div className="details-item">
              <span>البريد الإلكتروني</span>
              <strong dir="ltr">{display(student.email)}</strong>
            </div>

            <div className="details-item">
              <span>القسم</span>
              <strong>{display(departmentName)}</strong>
            </div>
          </div>
        </div>

        <div className="details-section">
          <h4>
            <Icon name="courses" size={15} />
            البيانات الأكاديمية
          </h4>

          <div className="details-grid three">
            <div className="details-item">
              <span>المستوى</span>
              <strong>{display(student.level)}</strong>
            </div>

            <div className="details-item">
              <span>المعدل التراكمي (GPA)</span>
              <strong>{student.gpa == null ? '—' : Number(student.gpa).toFixed(2)}</strong>
            </div>

            <div className="details-item">
              <span>المعدل الكلي (Total GPA)</span>
              <strong>
                {student.total_gpa == null ? '—' : Number(student.total_gpa).toFixed(2)}
              </strong>
            </div>
          </div>
        </div>

        <div className="details-section">
          <h4>
            <Icon name="enrollments" size={15} />
            المقررات المسجلة
          </h4>

          {loading ? (
            <p className="details-message">جاري تحميل المقررات...</p>
          ) : error ? (
            <p className="details-error">{error}</p>
          ) : courses.length === 0 ? (
            <p className="details-message">الطالب مش مسجل في أي مقررات لسه.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>كود المقرر</th>
                    <th>اسم المقرر</th>
                    <th>المستوى</th>
                    <th>تاريخ التسجيل</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id}>
                      <td data-label="كود المقرر">{display(course.code)}</td>
                      <td data-label="اسم المقرر">{display(course.name)}</td>
                      <td data-label="المستوى">{display(course.level)}</td>
                      <td data-label="تاريخ التسجيل">{formatDate(course.enrolled_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="details-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            <Icon name="check" size={16} />
            إغلاق
          </button>
        </div>
      </section>
    </div>
  )
}
