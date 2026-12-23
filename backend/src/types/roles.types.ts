import { Permission } from './permissions.types.js';

export interface Role {
  id: number;
  name: string;
  description: string;
  is_system: boolean;
  created_at?: Date | string;
}

export interface RoleWithPermissions extends Role {
  permissions: Permission[];
}

export interface CreateRoleInput {
  name: string;
  description: string;
  permission_ids: number[];
}

export interface UpdateRoleInput {
  name?: string;
  description?: string;
  permission_ids?: number[];
}
