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
