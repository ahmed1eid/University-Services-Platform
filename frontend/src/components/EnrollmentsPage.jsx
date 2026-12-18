import { useCallback, useEffect, useState } from 'react'
import * as api from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from './Icons.jsx'

export default function EnrollmentsPage({ notify }) {
  const { can } = useAuth()
  const canEnroll = can('enrollments:create')
  const canDrop = can('enrollments:delete')
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [studentId, setStudentId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [enrolled, setEnrolled] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)

    Promise.all([api.list('students'), api.list('courses')])
      .then(([s, c]) => {
        if (!active) return
        const studentRows = Array.isArray(s) ? s : []
        const courseRows = Array.isArray(c) ? c : []
        setStudents(studentRows)
        setCourses(courseRows)
        setStudentId((prev) => prev || (studentRows[0] ? String(studentRows[0].id) : ''))
        setCourseId((prev) => prev || (courseRows[0] ? String(courseRows[0].id) : ''))
        setLoadError('')
      })
      .catch((e) => {
        if (!active) return
        setLoadError(e.message)
        notify?.(e.message, true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [notify])

  const load = useCallback(async () => {
    if (!studentId) {
      setEnrolled([])
      setLoadError('')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const rows = await api.studentCourses(Number(studentId))
      setEnrolled(Array.isArray(rows) ? rows : [])
      setLoadError('')
    } catch (e) {
      setLoadError(e.message)
      notify?.(e.message, true)
    } finally {
      setLoading(false)
    }
  }, [studentId, notify])

  useEffect(() => {
    load()
  }, [load])

  const attempt = async (fn) => {
    try {
      await fn()
    } catch (e) {
      notify?.(e.message, true)
    }
  }

  const enroll = () =>
    attempt(async () => {
      if (!studentId) return notify?.('اختر الطالب الأول.', true)
      if (!courseId) return notify?.('اختر المقرر الأول.', true)
      await api.enroll(Number(studentId), Number(courseId))
      notify?.('تم تسجيل الطالب في المقرر.')
      await load()
    })

  const drop = (c) =>
    attempt(async () => {
      if (!confirm(`حذف مقرر «${c.name}» من تسجيلات الطالب؟`)) return
      await api.unenroll(Number(studentId), c.id)
      notify?.('تم حذف المقرر من تسجيلات الطالب.')
      await load()
    })

  const studentSelect = (
    <label className="field">
      الطالب
      <select
        aria-label="الطالب"
        value={studentId}
        onChange={(e) => setStudentId(e.target.value)}
      >
        {students.length === 0 && <option value="">مفيش طلاب</option>}
        {students.map((s) => (
          <option key={s.id} value={s.id}>
            {s.full_name} ({s.student_code})
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <>
      <div className="page-head">
        <div>
          <h2>التسجيلات</h2>
          <p className="page-sub">
            اختر طالباً لعرض مقرراته المسجلة، سجّله في مقرر جديد، أو احذف مقرراً من تسجيلاته.
          </p>
        </div>
      </div>

      {canEnroll ? (
        <div className="enroll-card">
          {studentSelect}

          <label className="field">
            المقرر
            <select
              aria-label="المقرر"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            >
              {courses.length === 0 && <option value="">مفيش مقررات</option>}
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="btn btn-primary"
            onClick={enroll}
            disabled={!studentId || !courseId}
          >
            <Icon name="plus" size={17} />
            تسجيل الطالب
          </button>
        </div>
      ) : (
        students.length > 0 && (
          <div className="enroll-card">{studentSelect}</div>
        )
      )}

      {loading ? (
        <div className="state-box" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>جاري تحميل التسجيلات...</span>
        </div>
      ) : loadError ? (
        <div className="state-box">
          <span className="state-icon">
            <Icon name="alert" size={22} />
          </span>
          <strong>تعذر تحميل التسجيلات</strong>
          <span>{loadError}</span>
          <button type="button" className="btn btn-sm" onClick={() => load()}>
            <Icon name="refresh" size={15} />
            حاول تاني
          </button>
        </div>
      ) : !studentId ? (
        <div className="state-box">
          <span className="state-icon">
            <Icon name="students" size={22} />
          </span>
          <strong>مفيش طلاب لسه</strong>
          <span>ضيف طالب أولاً علشان تقدر تدير تسجيلاته.</span>
        </div>
      ) : enrolled.length === 0 ? (
        <div className="state-box">
          <span className="state-icon">
            <Icon name="enrollments" size={22} />
          </span>
          <strong>الطالب مش مسجل في أي مقرر</strong>
          <span>
            {canEnroll
              ? 'اختار مقرر من فوق واضغط «تسجيل الطالب».'
              : 'مفيش مقررات مسجلة للطالب ده حالياً.'}
          </span>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>الكود</th>
                <th>المقرر</th>
                <th>المستوى</th>
                <th>تاريخ التسجيل</th>
                {canDrop && <th>إجراءات</th>}
              </tr>
            </thead>
            <tbody>
              {enrolled.map((c) => (
                <tr key={c.id}>
                  <td data-label="الكود">{c.code}</td>
                  <td data-label="المقرر">{c.name}</td>
                  <td data-label="المستوى">{c.level}</td>
                  <td data-label="تاريخ التسجيل">{String(c.enrolled_at ?? '—')}</td>
                  {canDrop && (
                    <td className="actions" data-label="إجراءات">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => drop(c)}
                        >
                          <Icon name="trash" size={14} />
                          حذف المقرر
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
