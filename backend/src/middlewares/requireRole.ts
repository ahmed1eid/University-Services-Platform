import { NextFunction, Request, Response } from 'express';
import { ADMIN_ROLE_NAME } from '../constants/auth.js';

export const requireRole = (allowedRoles: string | string[]) => {
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return (request: Request, response: Response, next: NextFunction): void => {
    const user = request.currentUser;

    if (!user) {
      response.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }

    const allowed = user.roles.some(
      (role) => role.name === ADMIN_ROLE_NAME || roles.includes(role.name),
    );

    if (!allowed) {
      response.status(403).json({ error: 'You do not have permission to perform this action.' });
      return;
    }

    next();
  };
};
