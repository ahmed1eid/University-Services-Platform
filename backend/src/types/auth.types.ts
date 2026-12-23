export interface SessionUser {
  id: number;
  email: string;
}

export interface RoleSummary {
  id: number;
  name: string;
}


export interface AuthUser {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
  created_at?: Date | string;
  roles: RoleSummary[];
  permissions: string[];
}

export interface AuthUserRecord extends AuthUser {
  password_hash: string;
}

export interface LoginInput {
  email: string;
  password: string;
}
