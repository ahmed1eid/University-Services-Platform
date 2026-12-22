export interface DefaultPermission {
  code: string;
  description: string;
}

const CRUD_RESOURCES: Array<[resource: string, description: string]> = [
  ['departments', 'academic departments'],
  ['doctors', 'doctors'],
  ['courses', 'courses'],
  ['teaching-assistants', 'teaching assistants'],
  ['students', 'students'],
];

const ADMIN_RESOURCES: Array<[resource: string, description: string]> = [
  ['users', 'user accounts'],
  ['roles', 'roles'],
  ['permissions', 'permissions'],
];

export const DEFAULT_PERMISSIONS: DefaultPermission[] = [
  ...CRUD_RESOURCES.flatMap(([resource, label]) => [
    { code: `${resource}:read`, description: `View ${label}` },
    { code: `${resource}:create`, description: `Create ${label}` },
    { code: `${resource}:update`, description: `Update ${label}` },
    { code: `${resource}:delete`, description: `Delete ${label}` },
  ]),
  { code: 'enrollments:read', description: 'View enrollments, student courses and course rosters' },
  { code: 'enrollments:create', description: 'Enroll students in courses' },
  { code: 'enrollments:delete', description: 'Drop students from courses' },
  ...ADMIN_RESOURCES.flatMap(([resource, label]) => [
    { code: `${resource}:read`, description: `View ${label}` },
    { code: `${resource}:create`, description: `Create ${label}` },
    { code: `${resource}:update`, description: `Update ${label}` },
    { code: `${resource}:delete`, description: `Delete ${label}` },
  ]),
];

export const PERMISSION_CODE_PATTERN = /^[a-z][a-z0-9-]*:[a-z][a-z0-9-]*$/;
// Role names are free-form display names: Arabic or English letters, digits, spaces, _ or -.
export const ROLE_NAME_PATTERN = /^[\p{L}][\p{L}\p{N} _-]*$/u;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
