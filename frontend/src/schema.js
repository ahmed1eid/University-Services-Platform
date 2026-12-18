// One schema drives every list page, form and table.
export const LABEL = {
  departments: 'name',
  doctors: 'full_name',
  courses: 'name',
  students: 'full_name',
  'teaching-assistants': 'full_name',
}

export const SCHEMA = {
  departments: {
    title: 'الأقسام',
    sub: 'إدارة الأقسام الأكاديمية داخل الكلية.',
    fields: [
      { key: 'name', label: 'اسم القسم' },
      { key: 'code', label: 'الكود' },
    ],
  },
  doctors: {
    title: 'أعضاء هيئة التدريس',
    sub: 'الدكاترة وأقسامهم الأكاديمية.',
    filter: 'departmentId',
    fields: [
      { key: 'full_name', label: 'الاسم بالكامل' },
      { key: 'email', label: 'البريد الإلكتروني', type: 'email' },
      { key: 'department_id', label: 'القسم', ref: 'departments' },
    ],
  },
  courses: {
    title: 'المقررات الدراسية',
    sub: 'المقررات ومستوياتها والدكتور المسؤول عن كل مقرر.',
    filter: 'departmentId',
    fields: [
      { key: 'name', label: 'اسم المقرر' },
      { key: 'code', label: 'الكود' },
      { key: 'level', label: 'المستوى', type: 'number', step: 1 },
      { key: 'department_id', label: 'القسم', ref: 'departments' },
      { key: 'doctor_id', label: 'الدكتور', ref: 'doctors' },
    ],
  },
  'teaching-assistants': {
    title: 'المساعدون التدريسيون',
    sub: 'المساعدون والمقررات التي يدعمونها.',
    fields: [
      { key: 'full_name', label: 'الاسم بالكامل' },
      { key: 'email', label: 'البريد الإلكتروني', type: 'email' },
      { key: 'course_id', label: 'المقرر', ref: 'courses' },
    ],
  },
  students: {
    title: 'الطلاب',
    sub: 'بيانات الطلاب والمستويات والمعدل التراكمي.',
    filter: 'departmentId',
    fields: [
      { key: 'full_name', label: 'الاسم بالكامل' },
      { key: 'student_code', label: 'كود الطالب' },
      { key: 'email', label: 'البريد الإلكتروني', type: 'email' },
      { key: 'level', label: 'المستوى', type: 'number', step: 1 },
      { key: 'gpa', label: 'المعدل التراكمي', type: 'number', step: 0.01 },
      { key: 'total_gpa', label: 'المعدل الكلي', type: 'number', step: 0.01 },
      { key: 'department_id', label: 'القسم', ref: 'departments' },
    ],
  },
}

export const ITEM_NAMES = {
  departments: 'قسم',
  doctors: 'عضو هيئة تدريس',
  courses: 'مقرر',
  'teaching-assistants': 'مساعد تدريسي',
  students: 'طالب',
}

export const ADMIN_ROUTE = 'admin'
export const ROUTES = ['dashboard', ...Object.keys(SCHEMA), 'enrollments', ADMIN_ROUTE]

export const NAMES = {
  dashboard: 'لوحة التحكم',
  ...Object.fromEntries(Object.entries(SCHEMA).map(([k, v]) => [k, v.title])),
  enrollments: 'التسجيلات',
  [ADMIN_ROUTE]: 'الإدارة والصلاحيات',
}
