import { NextFunction, Request, Response } from 'express';
import { ADMIN_ROLE_NAME } from '../constants/auth.js';

export const requirePermission = (requiredPermissions: string | string[]) => {
  const required = Array.isArray(requiredPermissions)
    ? requiredPermissions
    : [requiredPermissions];

  return (request: Request, response: Response, next: NextFunction): void => {
    const user = request.currentUser;

    if (!user) {
      response.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }

    const isAdmin = user.roles.some((role) => role.name === ADMIN_ROLE_NAME);
    const allowed =
      isAdmin || required.some((permission) => user.permissions.includes(permission));

    if (!allowed) {
      response
        .status(403)
        .json({ error: 'You do not have permission to perform this action.' });
      return;
    }

    next();
  };
};
