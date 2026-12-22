export interface Permission {
  id: number;
  code: string;
  description: string;
  created_at?: Date | string;
}

export interface CreatePermissionInput {
  code: string;
  description: string;
}

export interface UpdatePermissionInput {
  description?: string;
}
