import { RoleSummary } from './auth.types.js';

export interface User {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
  created_at?: Date | string;
  roles: RoleSummary[];
}

export interface UserDetails extends User {
  permissions: string[];
}

export interface CreateUserData {
  full_name: string;
  email: string;
  password: string;
  is_active: boolean;
  role_ids: number[];
}


export interface UpdateUserData {
  full_name?: string;
  email?: string;
  password?: string;
  is_active?: boolean;
  role_ids?: number[];
}
