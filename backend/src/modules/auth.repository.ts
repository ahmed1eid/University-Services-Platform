import { query } from '../config/db.js';
import { AuthUser, AuthUserRecord, RoleSummary } from '../types/auth.types.js';

interface AuthRow extends Omit<AuthUserRecord, 'roles' | 'permissions'> {
  roles: RoleSummary[] | string;
  permissions: string[] | string;
}

const AUTH_USER_SELECT = `
  SELECT
    u.id,
    u.full_name,
    u.email,
    u.password_hash,
    u.is_active,
    u.created_at,
    COALESCE((
      SELECT json_agg(json_build_object('id', r.id, 'name', r.name) ORDER BY r.name)
      FROM user_roles ur
      JOIN roles r ON r.id = ur.role_id
      WHERE ur.user_id = u.id
    ), '[]'::json) AS roles,
    COALESCE((
      SELECT json_agg(DISTINCT p.code ORDER BY p.code)
      FROM user_roles ur
      JOIN role_permissions rp ON rp.role_id = ur.role_id
      JOIN permissions p ON p.id = rp.permission_id
      WHERE ur.user_id = u.id
    ), '[]'::json) AS permissions
  FROM users u`;

function parseJsonArray<T>(value: T[] | string | null | undefined): T[] {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}


function toRecord(row: AuthRow): AuthUserRecord {
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    password_hash: row.password_hash,
    is_active: row.is_active,
    created_at: row.created_at,
    roles: parseJsonArray<RoleSummary>(row.roles),
    permissions: parseJsonArray<string>(row.permissions),
  };
}

export async function findByEmail(email: string): Promise<AuthUserRecord | null> {
  const result = await query<AuthRow>(
    `${AUTH_USER_SELECT} WHERE lower(u.email) = lower($1) LIMIT 1`,
    [email],
  );
  const row = result.rows[0];
  return row ? toRecord(row) : null;
}

export async function findById(id: number): Promise<AuthUser | null> {
  const result = await query<AuthRow>(`${AUTH_USER_SELECT} WHERE u.id = $1 LIMIT 1`, [id]);
  const row = result.rows[0];
  if (!row) return null;
  const { password_hash: _passwordHash, ...user } = toRecord(row);
  return user;
}
