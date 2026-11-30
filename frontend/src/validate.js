
// Validation rules aligned with the Backend API.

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
<<<<<<< HEAD
  students: ['full_name', 'level'],
=======
  students: ['level'],
>>>>>>> ed91328f8f040095bc44e484a26b4fad7499436a
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isRequired(resource, key, isEdit = false) {
  const rules = isEdit ? REQUIRED_UPDATE : REQUIRED_CREATE
  return (rules[resource] || []).includes(key)
}

export function validate(resource, data, isEdit = false) {
  const errors = []

  const requiredFields = isEdit
    ? REQUIRED_UPDATE[resource] || []
    : REQUIRED_CREATE[resource] || []

  for (const key of requiredFields) {
    const value = data[key]

    if (
      value === undefined ||
      value === null ||
      String(value).trim() === ''
    ) {
      errors.push(`${key} is required`)
    }
  }

  if (data.email && !EMAIL.test(data.email)) {
    errors.push('email is not a valid address')
  }

  for (const key of ['gpa', 'total_gpa']) {
    if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
      const value = Number(data[key])

      if (Number.isNaN(value) || value < 0 || value > 4) {
        errors.push(`${key} must be between 0.00 and 4.00`)
      }
    }
  }

  if (data.level !== undefined && data.level !== null && data.level !== '') {
    const level = Number(data.level)

    if (!Number.isInteger(level) || level < 1 || level > 4) {
      errors.push('level must be a whole number from 1 to 4')
    }
  }

  return errors
}
