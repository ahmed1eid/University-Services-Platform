import { PoolClient } from 'pg';
import pool, { query } from '../config/db.js';
import { Permission } from '../types/permissions.types.js';
import { Role, RoleWithPermissions } from '../types/roles.types.js';

interface RoleRow extends Role {
  permissions: Permission[] | string;
}

const ROLE_SELECT = `
  SELECT
    r.id,
    r.name,
    r.description,
    r.is_system,
    r.created_at,
    COALESCE((
      SELECT json_agg(
        json_build_object('id', p.id, 'code', p.code, 'description', p.description)
        ORDER BY p.code
      )
      FROM role_permissions rp
      JOIN permissions p ON p.id = rp.permission_id
      WHERE rp.role_id = r.id
    ), '[]'::json) AS permissions
  FROM roles r`;

function parsePermissions(value: Permission[] | string | null | undefined): Permission[] {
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

function toRoleWithPermissions(row: RoleRow): RoleWithPermissions {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    is_system: row.is_system,
    created_at: row.created_at,
    permissions: parsePermissions(row.permissions),
  };
}

async function replaceRolePermissions(
  client: PoolClient,
  roleId: number,
  permissionIds: number[],
): Promise<void> {
  await client.query('DELETE FROM role_permissions WHERE role_id = $1', [roleId]);
  if (permissionIds.length > 0) {
    await client.query(
      `INSERT INTO role_permissions (role_id, permission_id)
       SELECT $1, unnest($2::int[])`,
      [roleId, permissionIds],
    );
  }
}

export async function findAll(): Promise<RoleWithPermissions[]> {
  const result = await query<RoleRow>(`${ROLE_SELECT} ORDER BY r.is_system DESC, r.id`);
  return result.rows.map(toRoleWithPermissions);
}

export async function findById(id: number): Promise<RoleWithPermissions | null> {
  const result = await query<RoleRow>(`${ROLE_SELECT} WHERE r.id = $1`, [id]);
  const row = result.rows[0];
  return row ? toRoleWithPermissions(row) : null;
}

export async function findByName(name: string): Promise<Role | null> {
  const result = await query<Role>(
    'SELECT id, name, description, is_system, created_at FROM roles WHERE name = $1',
    [name],
  );
  return result.rows[0] ?? null;
}

export async function findByIds(ids: number[]): Promise<Role[]> {
  if (ids.length === 0) return [];
  const result = await query<Role>(
    'SELECT id, name, description, is_system, created_at FROM roles WHERE id = ANY($1::int[]) ORDER BY id',
    [ids],
  );
  return result.rows;
}

export async function create(input: {
  name: string;
  description: string;
  is_system: boolean;
  permission_ids: number[];
}): Promise<RoleWithPermissions> {
  const client = await pool.connect();
  let roleId: number;
  try {
    await client.query('BEGIN');
    const inserted = await client.query<Role>(
      `INSERT INTO roles (name, description, is_system)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, is_system, created_at`,
      [input.name, input.description, input.is_system],
    );
    roleId = inserted.rows[0].id;
    await replaceRolePermissions(client, roleId, input.permission_ids);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }

  const created = await findById(roleId);
  if (!created) {
    throw new Error('Created role could not be loaded');
  }
  return created;
}

export async function update(
  id: number,
  fields: { name?: string; description?: string },
  permissionIds?: number[],
): Promise<RoleWithPermissions | null> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const assignments: string[] = [];
    const values: unknown[] = [];

    if (fields.name !== undefined) {
      values.push(fields.name);
      assignments.push(`name = $${values.length}`);
    }
    if (fields.description !== undefined) {
      values.push(fields.description);
      assignments.push(`description = $${values.length}`);
    }

    if (assignments.length > 0) {
      values.push(id);
      const result = await client.query<{ id: number }>(
        `UPDATE roles SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING id`,
        values,
      );
      if ((result.rowCount ?? 0) === 0) {
        await client.query('ROLLBACK');
        return null;
      }
    }

    if (permissionIds !== undefined) {
      await replaceRolePermissions(client, id, permissionIds);
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }

  return findById(id);
}

export async function remove(id: number): Promise<boolean> {
  const result = await query<{ id: number }>(
    'DELETE FROM roles WHERE id = $1 RETURNING id',
    [id],
  );
  return result.rowCount !== null && result.rowCount > 0;
}
