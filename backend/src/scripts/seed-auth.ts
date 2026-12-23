import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import pool, { query } from '../config/db.js';
import {
  ADMIN_ROLE_NAME,
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_FULL_NAME,
  DEFAULT_ADMIN_PASSWORD,
} from '../constants/auth.js';
import { DEFAULT_PERMISSIONS } from '../constants/permissions.js';

async function main(): Promise<void> {
  // إذا كان seed-auth.ts داخل backend/src/scripts فالمسار النسبي لـ DB/auth_schema.sql من جذر المشروع هو:
  const schemaPath = path.resolve(process.cwd(), 'DB', 'auth_schema.sql');
  const schema = await readFile(schemaPath, 'utf8');
  await pool.query(schema);

  for (const permission of DEFAULT_PERMISSIONS) {
    await query(
      `INSERT INTO permissions (code, description)
       VALUES ($1, $2)
       ON CONFLICT (code) DO NOTHING`,
      [permission.code, permission.description],
    );
  }

  await query(
    `INSERT INTO roles (name, description, is_system)
     VALUES ($1, $2, TRUE)
     ON CONFLICT (name) DO UPDATE SET is_system = TRUE`,
    [ADMIN_ROLE_NAME, 'System administrator with full access to every permission.'],
  );

  // The admin role always holds every permission, including custom ones.
  await query(
    `INSERT INTO role_permissions (role_id, permission_id)
     SELECT r.id, p.id
     FROM roles r
     CROSS JOIN permissions p
     WHERE r.name = $1
     ON CONFLICT (role_id, permission_id) DO NOTHING`,
    [ADMIN_ROLE_NAME],
  );

  const adminEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
  const adminFullName = (process.env.ADMIN_FULL_NAME || DEFAULT_ADMIN_FULL_NAME).trim();
  const customPassword = process.env.ADMIN_PASSWORD;
  const adminPassword = customPassword || DEFAULT_ADMIN_PASSWORD;

  const existing = await query<{ id: number }>(
    'SELECT id FROM users WHERE lower(email) = lower($1)',
    [adminEmail],
  );

  let adminId: number;
  let created = false;

  if (existing.rows[0]) {
    adminId = existing.rows[0].id;
  } else {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    const inserted = await query<{ id: number }>(
      `INSERT INTO users (full_name, email, password_hash, is_active)
       VALUES ($1, $2, $3, TRUE)
       RETURNING id`,
      [adminFullName, adminEmail, passwordHash],
    );
    adminId = inserted.rows[0].id;
    created = true;
  }

  await query(
    `INSERT INTO user_roles (user_id, role_id)
     SELECT $1, id FROM roles WHERE name = $2
     ON CONFLICT (user_id, role_id) DO NOTHING`,
    [adminId, ADMIN_ROLE_NAME],
  );

  const permissionCount = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM role_permissions rp
     JOIN roles r ON r.id = rp.role_id WHERE r.name = $1`,
    [ADMIN_ROLE_NAME],
  );

  console.log(`Auth schema ready. Admin role has ${permissionCount.rows[0]?.count ?? 0} permissions.`);
  console.log(
    created
      ? `Created admin account: ${adminEmail}`
      : `Admin account already exists: ${adminEmail}`,
  );

  if (created && !customPassword) {
    console.log(`Default development password: ${DEFAULT_ADMIN_PASSWORD}`);
    console.log('Change this password after first login.');
  }
}

main()
  .catch((error) => {
    console.error('Auth seed failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
