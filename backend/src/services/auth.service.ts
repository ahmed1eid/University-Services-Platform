import bcrypt from 'bcryptjs';
import { EMAIL_PATTERN } from '../constants/permissions.js';
import * as repository from '../modules/auth.repository.js';
import { AppError } from '../modules/shared/errors.js';
import { bodyRecord, onlyKeys } from '../modules/shared/validation.js';
import { AuthUser } from '../types/auth.types.js';

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 200;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}


export async function login(input: unknown): Promise<AuthUser> {
  const body = bodyRecord(input);
  onlyKeys(body, ['email', 'password']);

  const rawEmail = body.email;
  const rawPassword = body.password;

  if (
    typeof rawEmail !== 'string' ||
    rawEmail.trim().length === 0 ||
    rawEmail.trim().length > 120 ||
    !EMAIL_PATTERN.test(rawEmail.trim())
  ) {
    throw new AppError(400, 'A valid email is required.');
  }

  if (
    typeof rawPassword !== 'string' ||
    rawPassword.length === 0 ||
    rawPassword.length > PASSWORD_MAX_LENGTH
  ) {
    throw new AppError(400, 'Password is required.');
  }

  const record = await repository.findByEmail(rawEmail.trim().toLowerCase());
  if (!record || !record.is_active) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const matches = await bcrypt.compare(rawPassword, record.password_hash);
  if (!matches) {
    throw new AppError(401, 'Invalid email or password.');
  }

  const { password_hash: _passwordHash, ...user } = record;
  return user;
}

export async function getCurrentUser(userId: number): Promise<AuthUser> {
  const user = await repository.findById(userId);
  if (!user || !user.is_active) {
    throw new AppError(401, 'Authentication required. Please sign in again.');
  }
  return user;
}

export async function findActiveUser(userId: number): Promise<AuthUser | null> {
  const user = await repository.findById(userId);
  if (!user || !user.is_active) return null;
  return user;
}
