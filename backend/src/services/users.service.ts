import { ADMIN_ROLE_NAME } from '../constants/auth.js';
import { EMAIL_PATTERN } from '../constants/permissions.js';
import * as rolesRepository from '../modules/roles.repository.js';
import { AppError } from '../modules/shared/errors.js';
import {
  bodyRecord,
  onlyKeys,
  optionalText,
  requiredText,
} from '../modules/shared/validation.js';
import * as usersRepository from '../modules/users.repository.js';
import * as authService from './auth.service.js';
import { User } from '../types/users.types.js';

function parseRoleIds(value: unknown): number[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) {
    throw new AppError(400, 'role_ids must be an array of positive integers.');
  }
  const ids = value.map((item) => {
    if (typeof item !== 'number' || !Number.isSafeInteger(item) || item <= 0) {
      throw new AppError(400, 'role_ids must be an array of positive integers.');
    }
    return item;
  });
  return [...new Set(ids)];
}


async function assertRolesExist(roleIds: number[]): Promise<void> {
  if (roleIds.length === 0) return;
  const found = await rolesRepository.findByIds(roleIds);
  if (found.length !== roleIds.length) {
    throw new AppError(400, 'role_ids must reference existing roles.');
  }
}

function parseEmail(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0 || value.trim().length > 120) {
    throw new AppError(400, 'A valid email is required.');
  }
  const normalized = value.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalized)) {
    throw new AppError(400, 'A valid email is required.');
  }
  return normalized;
}

function parsePassword(value: unknown): string {
  if (
    typeof value !== 'string' ||
    value.length < authService.PASSWORD_MIN_LENGTH ||
    value.length > authService.PASSWORD_MAX_LENGTH
  ) {
    throw new AppError(
      400,
      `password must be a string between ${authService.PASSWORD_MIN_LENGTH} and ${authService.PASSWORD_MAX_LENGTH} characters.`,
    );
  }
  return value;
}

function parseIsActive(value: unknown): boolean {
  if (typeof value !== 'boolean') {
    throw new AppError(400, 'is_active must be a boolean.');
  }
  return value;
}

async function isActiveAdmin(user: User, adminRoleId: number | null): Promise<boolean> {
  if (!user.is_active || adminRoleId === null) return false;
  return user.roles.some((role) => role.id === adminRoleId);
}

export async function list(): Promise<User[]> {
  return usersRepository.findAll();
}

export async function get(id: number): Promise<User> {
  const user = await usersRepository.findById(id);
  if (!user) {
    throw new AppError(404, 'User not found.');
  }
  return user;
}

export async function create(input: unknown): Promise<User> {
  const body = bodyRecord(input);
  onlyKeys(body, ['full_name', 'email', 'password', 'is_active', 'role_ids']);

  const fullName = requiredText(body, 'full_name', 120);
  const email = parseEmail(body.email);
  const password = parsePassword(body.password);
  const isActive = body.is_active === undefined ? true : parseIsActive(body.is_active);
  const roleIds = parseRoleIds(body.role_ids) ?? [];
  await assertRolesExist(roleIds);

  const passwordHash = await authService.hashPassword(password);
  return usersRepository.create({
    full_name: fullName,
    email,
    password_hash: passwordHash,
    is_active: isActive,
    role_ids: roleIds,
  });
}

export async function update(
  id: number,
  input: unknown,
  actorId?: number,
): Promise<User> {
  const body = bodyRecord(input);
  onlyKeys(body, ['full_name', 'email', 'password', 'is_active', 'role_ids']);

  const fullName = optionalText(body, 'full_name', 120);
  const email = body.email === undefined ? undefined : parseEmail(body.email);
  const password = body.password === undefined ? undefined : parsePassword(body.password);
  const isActive = body.is_active === undefined ? undefined : parseIsActive(body.is_active);
  const roleIds = parseRoleIds(body.role_ids);

  if (
    fullName === undefined &&
    email === undefined &&
    password === undefined &&
    isActive === undefined &&
    roleIds === undefined
  ) {
    throw new AppError(400, 'At least one field must be provided.');
  }

  const existing = await usersRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'User not found.');
  }

  if (isActive === false && actorId === id) {
    throw new AppError(400, 'You cannot deactivate your own account.');
  }

  const adminRole = await rolesRepository.findByName(ADMIN_ROLE_NAME);
  const adminRoleId = adminRole?.id ?? null;
  const nextActive = isActive ?? existing.is_active;
  const nextRoleIds = roleIds ?? existing.roles.map((role) => role.id);
  const remainsAdmin = adminRoleId !== null && nextRoleIds.includes(adminRoleId);

  if ((await isActiveAdmin(existing, adminRoleId)) && !(nextActive && remainsAdmin)) {
    const otherAdmins = await usersRepository.countActiveAdmins(id);
    if (otherAdmins === 0) {
      throw new AppError(400, 'At least one active administrator is required.');
    }
  }

  if (roleIds !== undefined) {
    await assertRolesExist(roleIds);
  }

  const passwordHash = password === undefined ? undefined : await authService.hashPassword(password);
  const updated = await usersRepository.update(
    id,
    { full_name: fullName, email, password_hash: passwordHash, is_active: isActive },
    roleIds,
  );
  if (!updated) {
    throw new AppError(404, 'User not found.');
  }
  return updated;
}

export async function remove(id: number, actorId?: number): Promise<void> {
  if (actorId === id) {
    throw new AppError(400, 'You cannot delete your own account.');
  }

  const existing = await usersRepository.findById(id);
  if (!existing) {
    throw new AppError(404, 'User not found.');
  }

  const adminRole = await rolesRepository.findByName(ADMIN_ROLE_NAME);
  if (await isActiveAdmin(existing, adminRole?.id ?? null)) {
    const otherAdmins = await usersRepository.countActiveAdmins(id);
    if (otherAdmins === 0) {
      throw new AppError(400, 'At least one active administrator is required.');
    }
  }

  if (!(await usersRepository.remove(id))) {
    throw new AppError(404, 'User not found.');
  }
}
