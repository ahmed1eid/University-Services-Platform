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