import 'express-session';
import type { AuthUser, SessionUser } from './auth.types.js';

declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
  }
}


declare global {
  namespace Express {
    interface Request {
      currentUser?: AuthUser;
    }
  }
}

export {};
