import { useEffect, useRef, useState } from 'react'
import { LABEL, ITEM_NAMES } from '../schema.js'
import { validate, isRequired } from '../validate.js'
import Icon from './Icons.jsx'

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
  const itemName = ITEM_NAMES[name] || 'سجل'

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
      className="modal-dialog"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form
        className="modal-form"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <div className="modal-head">
          <div className="modal-title">
            <span className="modal-icon" aria-hidden="true">
              <Icon name={isEdit ? 'edit' : 'plus'} size={19} />
            </span>
            <h3>{isEdit ? `تعديل ${itemName}` : `إضافة ${itemName}`}</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="إغلاق"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {fields.map((f) => (
          <label className="field" key={f.key}>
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
                <option value="">اختر...</option>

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
                dir={f.type === 'email' || f.type === 'number' ? 'ltr' : undefined}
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

        <ul className="form-errors" aria-live="polite">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={submitting}>
            إلغاء
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                جاري الحفظ...
              </>
            ) : (
              <>
                <Icon name="check" size={16} />
                {isEdit ? 'حفظ التعديلات' : 'إضافة'}
              </>
            )}
          </button>
        </div>
      </form>
    </dialog>
  )
}
