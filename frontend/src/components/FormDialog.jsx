import { useEffect, useRef, useState } from 'react'
import { LABEL } from '../schema.js'
import { validate, isRequired } from '../validate.js'

// Fields accepted by the Backend when editing these resources.
const EDITABLE_FIELDS = {
  courses: ['name', 'code', 'level', 'doctor_id'],
  students: ['full_name', 'level', 'gpa', 'total_gpa', 'department_id'],
}

export default function FormDialog({ name, cfg, row, refData, onClose, onSave }) {
  const dlg = useRef(null)
  const isEdit = Boolean(row)

  const fields =
    isEdit && EDITABLE_FIELDS[name]
      ? cfg.fields.filter((f) => EDITABLE_FIELDS[name].includes(f.key))
      : cfg.fields

  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.key, row?.[f.key] ?? '']))
  )
  const [errors, setErrors] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const single = cfg.title.toLowerCase().replace(/s$/, '')

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (!d.open && typeof d.showModal === 'function') {
      try {
        d.showModal()
      } catch {
        // Fallback if modal dialog is not supported in a test environment.
      }
    }
  }, [])

  const submit = async () => {
    if (submitting) return
    const data = {}

    for (const f of fields) {
      const v = values[f.key]
      data[f.key] =
        f.ref || f.type === 'number'
          ? v === '' || v === null
            ? null
            : Number(v)
          : String(v).trim()
    }

    const problems = validate(name, data, isEdit)
    setErrors(problems)

    if (!problems.length) {
      setSubmitting(true)
      try {
        await onSave(data)
      } finally {
        setSubmitting(false)
      }
    }
  }

  return (
    <dialog
      ref={dlg}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <h3>{row ? `Edit ${single}` : `Add ${single}`}</h3>

        {fields.map((f) => (
          <label className="f" key={f.key}>
            {f.label}

            {f.ref ? (
              <select
                required={isRequired(name, f.key, isEdit)}
                value={values[f.key] ?? ''}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    [f.key]: e.target.value,
                  }))
                }
              >
                <option value="">None</option>

                {(refData[f.ref] || []).map((o) => (
                  <option key={o.id} value={o.id}>
                    {o[LABEL[f.ref]]}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={f.type || 'text'}
                step={f.step}
                required={isRequired(name, f.key, isEdit)}
                value={values[f.key] ?? ''}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    [f.key]: e.target.value,
                  }))
                }
              />
            )}
          </label>
        ))}

        <ul className="errs" aria-live="polite">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>

        <div className="row">
          <button type="button" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="primary" disabled={submitting}>
            Save changes
          </button>
        </div>
      </form>
    </dialog>
  )
}