// Validation rules aligned with the Backend API.
import { SCHEMA } from './schema.js'

const REQUIRED_CREATE = {
  departments: ['name', 'code'],
  doctors: ['full_name', 'email'],
  courses: ['name', 'code', 'level', 'department_id'],
  'teaching-assistants': ['full_name', 'email', 'course_id'],
  students: ['full_name', 'student_code', 'email', 'level', 'department_id'],
}

// Fields that must remain filled when editing.
const REQUIRED_UPDATE = {
  departments: ['name', 'code'],
  doctors: ['full_name', 'email'],
  courses: ['name', 'code', 'level'],
  'teaching-assistants': ['full_name', 'email'],
  students: ['full_name', 'level'],
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === ''
}

function labelFor(resource, key) {
  return SCHEMA[resource]?.fields.find((field) => field.key === key)?.label || key
}

export function isRequired(resource, key, isEdit = false) {
  const rules = isEdit ? REQUIRED_UPDATE : REQUIRED_CREATE
  return (rules[resource] || []).includes(key)
}

export function validate(resource, data = {}, isEdit = false) {
  const errors = []
  const payload = data && typeof data === 'object' ? data : {}

  const requiredFields = isEdit
    ? REQUIRED_UPDATE[resource] || []
    : REQUIRED_CREATE[resource] || []

  for (const key of requiredFields) {
    if (isEmpty(payload[key])) {
      errors.push(`${labelFor(resource, key)} مطلوب.`)
    }
  }

  if (!isEmpty(payload.email) && !EMAIL.test(String(payload.email).trim())) {
    errors.push('البريد الإلكتروني غير صالح.')
  }

  for (const key of ['gpa', 'total_gpa']) {
    if (!isEmpty(payload[key])) {
      const value = Number(payload[key])

      if (!Number.isFinite(value) || value < 0 || value > 4) {
        errors.push(`${labelFor(resource, key)} لازم يكون بين 0.00 و 4.00.`)
      }
    }
  }

  if (!isEmpty(payload.level)) {
    const rawLevel = payload.level
    const isNumericInput =
      typeof rawLevel === 'number' ||
      (typeof rawLevel === 'string' && rawLevel.trim() !== '')
    const level = Number(rawLevel)

    if (!isNumericInput || !Number.isInteger(level) || level < 1 || level > 4) {
      errors.push(`${labelFor(resource, 'level')} لازم يكون رقم صحيح من 1 إلى 4.`)
    }
  }

  return errors
}
