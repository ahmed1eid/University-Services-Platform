import { PoolClient } from 'pg';
import pool, { query } from '../config/db.js';
import { RoleSummary } from '../types/auth.types.js';
import { User } from '../types/users.types.js';

interface UserRow extends Omit<User, 'roles'> {
  roles: RoleSummary[] | string;
}


const USER_SELECT = `
  SELECT
    u.id,
    u.full_name,
    u.email,
    u.is_active,
    u.created_at,
    COALESCE((
      SELECT json_agg(json_build_object('id', r.id, 'name', r.name) ORDER BY r.name)
      FROM user_roles ur
      JOIN roles r ON r.id = ur.role_id
      WHERE ur.user_id = u.id
    ), '[]'::json) AS roles
  FROM users u`;

function parseRoles(value: RoleSummary[] | string | null | undefined): RoleSummary[] {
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

function toUser(row: UserRow): User {
  return {
    id: row.id,
    full_name: row.full_name,
    email: row.email,
    is_active: row.is_active,
    created_at: row.created_at,
    roles: parseRoles(row.roles),
  };
}

async function replaceUserRoles(
  client: PoolClient,
  userId: number,
  roleIds: number[],
): Promise<void> {
  await client.query('DELETE FROM user_roles WHERE user_id = $1', [userId]);
  if (roleIds.length > 0) {
    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       SELECT $1, unnest($2::int[])`,
      [userId, roleIds],
    );
  }
}

export async function findAll(): Promise<User[]> {
  const result = await query<UserRow>(`${USER_SELECT} ORDER BY u.id`);
  return result.rows.map(toUser);
}

export async function findById(id: number): Promise<User | null> {
  const result = await query<UserRow>(`${USER_SELECT} WHERE u.id = $1`, [id]);
  const row = result.rows[0];
  return row ? toUser(row) : null;
}

export async function create(input: {
  full_name: string;
  email: string;
  password_hash: string;
  is_active: boolean;
  role_ids: number[];
}): Promise<User> {
  const client = await pool.connect();
  let userId: number;
  try {
    await client.query('BEGIN');
    const inserted = await client.query<{ id: number }>(
      `INSERT INTO users (full_name, email, password_hash, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [input.full_name, input.email, input.password_hash, input.is_active],
    );
    userId = inserted.rows[0].id;
    await replaceUserRoles(client, userId, input.role_ids);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }

  const created = await findById(userId);
  if (!created) {
    throw new Error('Created user could not be loaded');
  }
  return created;
}

export async function update(
  id: number,
  fields: {
    full_name?: string;
    email?: string;
    password_hash?: string;
    is_active?: boolean;
  },
  roleIds?: number[],
): Promise<User | null> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const assignments: string[] = [];
    const values: unknown[] = [];

    if (fields.full_name !== undefined) {
      values.push(fields.full_name);
      assignments.push(`full_name = $${values.length}`);
    }
    if (fields.email !== undefined) {
      values.push(fields.email);
      assignments.push(`email = $${values.length}`);
    }
    if (fields.password_hash !== undefined) {
      values.push(fields.password_hash);
      assignments.push(`password_hash = $${values.length}`);
    }
    if (fields.is_active !== undefined) {
      values.push(fields.is_active);
      assignments.push(`is_active = $${values.length}`);
    }

    if (assignments.length > 0) {
      values.push(id);
      const result = await client.query<{ id: number }>(
        `UPDATE users SET ${assignments.join(', ')} WHERE id = $${values.length} RETURNING id`,
        values,
      );
      if ((result.rowCount ?? 0) === 0) {
        await client.query('ROLLBACK');
        return null;
      }
    }

    if (roleIds !== undefined) {
      await replaceUserRoles(client, id, roleIds);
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
  const result = await query<{ id: number }>('DELETE FROM users WHERE id = $1 RETURNING id', [id]);
  return result.rowCount !== null && result.rowCount > 0;
}

export async function countActiveAdmins(excludeUserId?: number): Promise<number> {
  const result = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count
     FROM users u
     JOIN user_roles ur ON ur.user_id = u.id
     JOIN roles r ON r.id = ur.role_id
     WHERE r.name = 'admin'
       AND u.is_active = TRUE
       AND ($1::int IS NULL OR u.id <> $1)`,
    [excludeUserId ?? null],
  );
  return result.rows[0]?.count ?? 0;
}
