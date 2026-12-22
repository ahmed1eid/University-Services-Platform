import { query } from '../config/db.js';
import { Permission } from '../types/permissions.types.js';

export async function findAll(): Promise<Permission[]> {
  const result = await query<Permission>(
    'SELECT id, code, description, created_at FROM permissions ORDER BY code',
  );
  return result.rows;
}

export async function findById(id: number): Promise<Permission | null> {
  const result = await query<Permission>(
    'SELECT id, code, description, created_at FROM permissions WHERE id = $1',
    [id],
  );
  return result.rows[0] ?? null;
}

export async function findByCode(code: string): Promise<Permission | null> {
  const result = await query<Permission>(
    'SELECT id, code, description, created_at FROM permissions WHERE code = $1',
    [code],
  );
  return result.rows[0] ?? null;
}

export async function findByIds(ids: number[]): Promise<Permission[]> {
  if (ids.length === 0) return [];
  const result = await query<Permission>(
    'SELECT id, code, description, created_at FROM permissions WHERE id = ANY($1::int[]) ORDER BY id',
    [ids],
  );
  return result.rows;
}

export async function create(input: {
  code: string;
  description: string;
}): Promise<Permission> {
  const result = await query<Permission>(
    `INSERT INTO permissions (code, description)
     VALUES ($1, $2)
     RETURNING id, code, description, created_at`,
    [input.code, input.description],
  );
  return result.rows[0];
}

export async function update(
  id: number,
  input: { description: string },
): Promise<Permission | null> {
  const result = await query<Permission>(
    `UPDATE permissions SET description = $1
     WHERE id = $2
     RETURNING id, code, description, created_at`,
    [input.description, id],
  );
  return result.rows[0] ?? null;
}

export async function remove(id: number): Promise<boolean> {
  const result = await query<{ id: number }>(
    'DELETE FROM permissions WHERE id = $1 RETURNING id',
    [id],
  );
  return result.rowCount !== null && result.rowCount > 0;
}

export async function assignToRoleByName(roleName: string, permissionId: number): Promise<void> {
  await query(
    `INSERT INTO role_permissions (role_id, permission_id)
     SELECT id, $2 FROM roles WHERE name = $1
     ON CONFLICT (role_id, permission_id) DO NOTHING`,
    [roleName, permissionId],
  );
}
