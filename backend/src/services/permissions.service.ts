import { ADMIN_ROLE_NAME } from '../constants/auth.js';
import { PERMISSION_CODE_PATTERN } from '../constants/permissions.js';
import * as repository from '../modules/permissions.repository.js';
import { AppError } from '../modules/shared/errors.js';
import {
  bodyRecord,
  onlyKeys,
  optionalText,
  requiredText,
} from '../modules/shared/validation.js';
import { Permission } from '../types/permissions.types.js';

export async function list(): Promise<Permission[]> {
  return repository.findAll();
}

export async function get(id: number): Promise<Permission> {
  const permission = await repository.findById(id);
  if (!permission) {
    throw new AppError(404, 'Permission not found.');
  }
  return permission;
}

export async function create(input: unknown): Promise<Permission> {
  const body = bodyRecord(input);
  onlyKeys(body, ['code', 'description']);

  const code = requiredText(body, 'code', 100).toLowerCase();
  if (!PERMISSION_CODE_PATTERN.test(code)) {
    throw new AppError(
      400,
      'code must follow the "resource:action" format using lowercase letters, digits, and hyphens (e.g. reports:read).',
    );
  }

  const description = optionalText(body, 'description', 255) ?? '';

  const permission = await repository.create({ code, description });

  // The built-in admin role always receives every permission, including new ones.
  await repository.assignToRoleByName(ADMIN_ROLE_NAME, permission.id);

  return permission;
}

export async function update(id: number, input: unknown): Promise<Permission> {
  const body = bodyRecord(input);
  onlyKeys(body, ['description']);

  const description = optionalText(body, 'description', 255);
  if (description === undefined) {
    throw new AppError(400, 'description is required.');
  }

  const permission = await repository.update(id, { description });
  if (!permission) {
    throw new AppError(404, 'Permission not found.');
  }
  return permission;
}

export async function remove(id: number): Promise<void> {
  if (!(await repository.remove(id))) {
    throw new AppError(404, 'Permission not found.');
  }
}
