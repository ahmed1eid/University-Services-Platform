import { ADMIN_ROLE_NAME } from '../constants/auth.js';
import { ROLE_NAME_PATTERN } from '../constants/permissions.js';
import * as permissionsRepository from '../modules/permissions.repository.js';
import * as repository from '../modules/roles.repository.js';
import { AppError } from '../modules/shared/errors.js';
import {
  bodyRecord,
  onlyKeys,
  optionalText,
  requiredText,
} from '../modules/shared/validation.js';
import { RoleWithPermissions } from '../types/roles.types.js';

function parsePermissionIds(value: unknown): number[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) {
    throw new AppError(400, 'permission_ids must be an array of positive integers.');
  }
  const ids = value.map((item) => {
    if (typeof item !== 'number' || !Number.isSafeInteger(item) || item <= 0) {
      throw new AppError(400, 'permission_ids must be an array of positive integers.');
    }
    return item;
  });
  return [...new Set(ids)];
}

async function assertPermissionsExist(ids: number[]): Promise<void> {
  if (ids.length === 0) return;
  const found = await permissionsRepository.findByIds(ids);
  if (found.length !== ids.length) {
    throw new AppError(400, 'permission_ids must reference existing permissions.');
  }
}

export async function list(): Promise<RoleWithPermissions[]> {
  return repository.findAll();
}

export async function get(id: number): Promise<RoleWithPermissions> {
  const role = await repository.findById(id);
  if (!role) {
    throw new AppError(404, 'Role not found.');
  }
  return role;
}

export async function create(input: unknown): Promise<RoleWithPermissions> {
  const body = bodyRecord(input);
  onlyKeys(body, ['name', 'description', 'permission_ids']);

  const name = requiredText(body, 'name', 50).toLowerCase();
  if (!ROLE_NAME_PATTERN.test(name)) {
    throw new AppError(
      400,
      'name must start with a letter (Arabic or English) and contain only letters, digits, spaces, _ or -.',
    );
  }

  const description = optionalText(body, 'description', 255) ?? '';
  const permissionIds = parsePermissionIds(body.permission_ids) ?? [];
  await assertPermissionsExist(permissionIds);

  if (name === ADMIN_ROLE_NAME) {
    throw new AppError(400, 'The admin role already exists.');
  }

  return repository.create({
    name,
    description,
    is_system: false,
    permission_ids: permissionIds,
  });
}

export async function update(id: number, input: unknown): Promise<RoleWithPermissions> {
  const body = bodyRecord(input);
  onlyKeys(body, ['name', 'description', 'permission_ids']);

  const existing = await repository.findById(id);
  if (!existing) {
    throw new AppError(404, 'Role not found.');
  }

  const name = optionalText(body, 'name', 50)?.toLowerCase();
  if (name !== undefined) {
    if (!ROLE_NAME_PATTERN.test(name)) {
      throw new AppError(
        400,
        'name must start with a letter (Arabic or English) and contain only letters, digits, spaces, _ or -.',
      );
    }
    if (existing.is_system && name !== existing.name) {
      throw new AppError(400, 'System roles cannot be renamed.');
    }
    if (name === ADMIN_ROLE_NAME && existing.name !== ADMIN_ROLE_NAME) {
      throw new AppError(400, 'The name "admin" is reserved for the system role.');
    }
  }

  const description = optionalText(body, 'description', 255);
  const parsedPermissionIds = parsePermissionIds(body.permission_ids);

  if (name === undefined && description === undefined && parsedPermissionIds === undefined) {
    throw new AppError(400, 'At least one field must be provided.');
  }

  let permissionIds = parsedPermissionIds;
  const isAdminRole = existing.name === ADMIN_ROLE_NAME || existing.is_system;
  if (isAdminRole) {
    // The admin/system role always keeps every permission.
    const allPermissions = await permissionsRepository.findAll();
    permissionIds = allPermissions.map((permission) => permission.id);
  } else if (permissionIds !== undefined) {
    await assertPermissionsExist(permissionIds);
  }

  const updated = await repository.update(id, { name, description }, permissionIds);
  if (!updated) {
    throw new AppError(404, 'Role not found.');
  }
  return updated;
}

export async function remove(id: number): Promise<void> {
  const existing = await repository.findById(id);
  if (!existing) {
    throw new AppError(404, 'Role not found.');
  }
  if (existing.is_system) {
    throw new AppError(400, 'System roles cannot be deleted.');
  }
  if (!(await repository.remove(id))) {
    throw new AppError(404, 'Role not found.');
  }
}
