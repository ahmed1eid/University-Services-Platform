import 'express-session';

export type UserRole = 'doctor' | 'student';

export interface SessionUser {
  id: number;
  email: string;
  role: UserRole;
  studentId?: number | null;
  doctorId?: number | null;
}

declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
  }
}
