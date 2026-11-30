
<<<<<<< HEAD
import { useState } from 'react'
=======
import { useEffect, useRef, useState } from 'react'
>>>>>>> ed91328f8f040095bc44e484a26b4fad7499436a
import { LABEL } from '../schema.js'
import { validate, isRequired } from '../validate.js'

// Fields accepted by the Backend when editing these resources.
const EDITABLE_FIELDS = {
  courses: ['name', 'code', 'level', 'doctor_id'],
<<<<<<< HEAD
  students: ['full_name', 'level', 'gpa', 'total_gpa', 'department_id'],
}

export default function FormDialog({ name, cfg, row, refData, onClose, onSave }) {
=======
  students: ['level', 'gpa', 'total_gpa', 'department_id'],
}

export default function FormDialog({ name, cfg, row, refData, onClose, onSave }) {
  const dlg = useRef()
>>>>>>> ed91328f8f040095bc44e484a26b4fad7499436a
  const isEdit = Boolean(row)

  const fields = isEdit && EDITABLE_FIELDS[name]
    ? cfg.fields.filter((f) => EDITABLE_FIELDS[name].includes(f.key))
    : cfg.fields

  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.key, row?.[f.key] ?? '']))
  )
  const [errors, setErrors] = useState([])
  const single = cfg.title.toLowerCase().replace(/s$/, '')

<<<<<<< HEAD
=======
  useEffect(() => {
    const d = dlg.current
    if (!d.open) d.showModal()
    return () => {
      if (d.open) d.close()
    }
  }, [])

>>>>>>> ed91328f8f040095bc44e484a26b4fad7499436a
  const submit = async () => {
    const data = {}

    for (const f of fields) {
      const v = values[f.key]
      data[f.key] =
        f.ref || f.type === 'number'
          ? (v === '' || v === null ? null : Number(v))
          : String(v).trim()
    }

    const problems = validate(name, data, isEdit)
    setErrors(problems)

    if (!problems.length) {
      await onSave(data)
    }
  }

  return (
<<<<<<< HEAD
    <div
      className="form-overlay"
      role="dialog"
      aria-modal="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
=======
    <dialog ref={dlg} onClose={onClose}>
>>>>>>> ed91328f8f040095bc44e484a26b4fad7499436a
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
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="primary">
            Save changes
          </button>
        </div>
      </form>
<<<<<<< HEAD
    </div>
=======
    </dialog>
>>>>>>> ed91328f8f040095bc44e484a26b4fad7499436a
  )
}
