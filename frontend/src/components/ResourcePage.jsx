import { useCallback, useEffect, useState } from 'react'
import * as api from '../api.js'
import { SCHEMA, LABEL, ITEM_NAMES } from '../schema.js'
import { useAuth } from '../context/AuthContext.jsx'
import FormDialog from './FormDialog.jsx'
import StudentDetails from './StudentDetails.jsx'
import Icon from './Icons.jsx'

const show = (key, v) =>
  v == null || v === ''
    ? '—'
    : key === 'gpa' || key === 'total_gpa'
      ? Number(v).toFixed(2)
      : String(v)

export default function ResourcePage({ name, notify }) {
  const cfg = SCHEMA[name]
  const { can } = useAuth()
  const canCreate = can(`${name}:create`)
  const canUpdate = can(`${name}:update`)
  const canDelete = can(`${name}:delete`)
  const hasRowActions = canUpdate || canDelete || name === 'students'
  const [rows, setRows] = useState([])
  const [refData, setRefData] = useState({})
  const [departments, setDepartments] = useState([])
  const [search, setSearch] = useState('')
  const [dept, setDept] = useState('')
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)

  const reloadReferences = useCallback(async () => {
    const refs = [...new Set(cfg.fields.filter((f) => f.ref).map((f) => f.ref))]
    const readableRefs = refs.filter((resource) => can(`${resource}:read`))
    if (readableRefs.length === 0) {
      setRefData({})
      return
    }
    const settled = await Promise.allSettled(readableRefs.map((resource) => api.list(resource)))
    setRefData(
      Object.fromEntries(
        readableRefs.map((resource, index) => {
          const result = settled[index]
          return [
            resource,
            result.status === 'fulfilled' && Array.isArray(result.value) ? result.value : [],
          ]
        })
      )
    )
  }, [cfg, can])

  useEffect(() => {
    let active = true

    reloadReferences()

    if (cfg.filter && can('departments:read')) {
      api
        .list('departments')
        .then((listRows) => {
          if (active) setDepartments(Array.isArray(listRows) ? listRows : [])
        })
        .catch(() => {})
    }

    return () => {
      active = false
    }
  }, [cfg, reloadReferences, can])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (search) params.search = search
      if (dept) {
        if (cfg.filter) params[cfg.filter] = dept
        if (name === 'students' || name === 'courses') params.departmentId = dept
      }

      const result = await api.list(name, params)
      setRows(Array.isArray(result) ? result : [])
      setLoadError('')
    } catch (e) {
      setLoadError(e.message)
    } finally {
      setLoading(false)
    }
  }, [name, cfg, search, dept])

  useEffect(() => {
    load()
  }, [load])

  const refName = (ref, id) =>
    (refData[ref] || []).find((x) => String(x.id) === String(id))?.[LABEL[ref]] ?? '—'

  const attempt = async (fn) => {
    try {
      await fn()
    } catch (e) {
      notify?.(e.message, true)
    }
  }

  const save = (data) =>
    attempt(async () => {
      const payload = Object.fromEntries(
        Object.entries(data).map(([key, value]) => {
          if (
            key === 'department_id' ||
            key === 'doctor_id' ||
            key === 'course_id' ||
            key === 'level' ||
            key === 'gpa' ||
            key === 'total_gpa'
          ) {
            return [key, value === null || value === '' ? null : Number(value)]
          }
          return [key, typeof value === 'string' ? value.trim() : value]
        })
      )

      if (editing?.id) {
        await api.update(name, editing.id, payload)
      } else {
        await api.create(name, payload)
      }

      setEditing(null)
      notify?.('تم الحفظ بنجاح.')
      await reloadReferences()
      await load()
    })

  const del = (r) =>
    attempt(async () => {
      if (
        !confirm(
          `هل أنت متأكد من حذف هذا ال${ITEM_NAMES[name] || 'سجل'}؟ قد يتم حذف بيانات مرتبطة به.`
        )
      ) {
        return
      }

      await api.remove(name, r.id)
      notify?.('تم الحذف بنجاح.')
      await reloadReferences()
      await load()
    })

  return (
    <>
      <div className="page-head">
        <div>
          <h2>{cfg.title}</h2>
          <p className="page-sub">{cfg.sub}</p>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Icon name="search" size={17} />
            <input
              type="search"
              placeholder={`ابحث في ${cfg.title}...`}
              aria-label="بحث"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {cfg.filter && departments.length > 0 && (
            <select
              aria-label="تصفية حسب القسم"
              value={dept}
              onChange={(e) => setDept(e.target.value)}
            >
              <option value="">كل الأقسام</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}

          {canCreate && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={(event) => {
                event.preventDefault()
                setEditing({})
              }}
            >
              <Icon name="plus" size={17} />
              إضافة {ITEM_NAMES[name]}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="state-box" role="status">
          <span className="spinner" aria-hidden="true" />
          <span>جاري تحميل {cfg.title}...</span>
        </div>
      ) : loadError ? (
        <div className="state-box">
          <span className="state-icon">
            <Icon name="alert" size={22} />
          </span>
          <strong>تعذر تحميل البيانات</strong>
          <span>{loadError}</span>
          <button type="button" className="btn btn-sm" onClick={() => load()}>
            <Icon name="refresh" size={15} />
            حاول تاني
          </button>
        </div>
      ) : rows.length === 0 ? (
        <div className="state-box">
          <span className="state-icon">
            <Icon name="info" size={22} />
          </span>
          <strong>مفيش {cfg.title} للعرض</strong>
          <span>
            {canCreate
              ? `اضغط على «إضافة ${ITEM_NAMES[name]}» لعمل أول سجل.`
              : 'مفيش سجلات متاحة حالياً.'}
          </span>
          {canCreate && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setEditing({})}>
              <Icon name="plus" size={15} />
              إضافة {ITEM_NAMES[name]}
            </button>
          )}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {cfg.fields.map((f) => (
                  <th key={f.key}>{f.label}</th>
                ))}
                {hasRowActions && <th>إجراءات</th>}
              </tr>
            </thead>

            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  {cfg.fields.map((f) => (
                    <td key={f.key} data-label={f.label}>
                      {f.ref ? refName(f.ref, r[f.key]) : show(f.key, r[f.key])}
                    </td>
                  ))}

                  {hasRowActions && (
                    <td className="actions" data-label="إجراءات">
                      <div className="row-actions">
                        {name === 'students' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() => setViewing(r)}
                          >
                            <Icon name="eye" size={15} />
                            التفاصيل
                          </button>
                        )}

                        {canUpdate && (
                          <button
                            type="button"
                            className="btn btn-sm btn-ghost"
                            onClick={() => setEditing(r)}
                          >
                            <Icon name="edit" size={14} />
                            تعديل
                          </button>
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => del(r)}
                          >
                            <Icon name="trash" size={14} />
                            حذف
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <FormDialog
          name={name}
          cfg={cfg}
          row={editing.id ? editing : null}
          refData={refData}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}

      {viewing && (
        <StudentDetails
          student={viewing}
          departmentName={refName('departments', viewing.department_id)}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  )
}
