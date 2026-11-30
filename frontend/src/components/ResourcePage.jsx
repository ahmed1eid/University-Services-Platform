import { useCallback, useEffect, useState } from 'react'
import * as api from '../api.js'
import { SCHEMA, LABEL } from '../schema.js'
import FormDialog from './FormDialog.jsx'
import StudentDetails from './StudentDetails.jsx'

const show = (key, v) =>
  v == null || v === ''
    ? '—'
    : key === 'gpa' || key === 'total_gpa'
      ? Number(v).toFixed(2)
      : String(v)

export default function ResourcePage({ name, notify }) {
  const cfg = SCHEMA[name]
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
    const pairs = await Promise.all(
      refs.map(async (resource) => [resource, await api.list(resource)])
    )
    setRefData(Object.fromEntries(pairs))
  }, [cfg])

  useEffect(() => {
    let active = true
    reloadReferences()
      .then(() => {
        if (!active) return
        setLoadError('')
      })
      .catch((e) => {
        if (!active) return
        setLoadError(e.message)
      })

    if (cfg.filter) {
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
  }, [cfg, reloadReferences])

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
      notify?.('Saved')
      await reloadReferences()
      await load()
    })

  const del = (r) =>
    attempt(async () => {
      if (!confirm('Delete this record? Related data may also be removed.')) return

      await api.remove(name, r.id)
      notify?.('Deleted')
      await reloadReferences()
      await load()
    })

  return (
    <>
      <div className="head">
        <div>
          <h2>{cfg.title}</h2>
          <p className="sub">{cfg.sub}</p>
        </div>

        <div className="tools">
          <input
            type="search"
            placeholder="Search…"
            aria-label="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {cfg.filter && (
            <select
              aria-label="Filter by department"
              value={dept}
              onChange={(e) => setDept(e.target.value)}
            >
              <option value="">All departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            className="primary"
            onClick={(event) => {
              event.preventDefault()
              setEditing({})
            }}
          >
            Add
          </button>
        </div>
      </div>

      {loading ? (
        <div className="empty">Loading {cfg.title.toLowerCase()}...</div>
      ) : loadError ? (
        <div className="empty">
          Could not load data: {loadError}. Check the API base URL, or clear it
          to use demo data.
        </div>
      ) : rows.length === 0 ? (
        <div className="empty">
          No {cfg.title.toLowerCase()} found. Use “Add” to create the first one.
        </div>
      ) : (
        <div className="wrap">
          <table>
            <thead>
              <tr>
                {cfg.fields.map((f) => (
                  <th key={f.key}>{f.label}</th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  {cfg.fields.map((f) => (
                    <td key={f.key}>
                      {f.ref
                        ? refName(f.ref, r[f.key])
                        : show(f.key, r[f.key])}
                    </td>
                  ))}

                  <td className="act">
                    {name === 'students' && (
                      <button
                        type="button"
                        className="small"
                        onClick={() => setViewing(r)}
                      >
                        View Details
                      </button>
                    )}

                    <button
                      type="button"
                      className="small"
                      onClick={() => setEditing(r)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="small danger"
                      onClick={() => del(r)}
                    >
                      Delete
                    </button>
                  </td>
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