import { Request, Response, NextFunction } from 'express';
import { UserRole } from '../types/express-session.js';

export const requireRole = (allowedRoles: UserRole | UserRole[]) => {
  const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.session || !req.session.user) {
      res.status(401).json({
        success: false,
        message: 'غير مصرح لك بالوصول. يرجى تسجيل الدخول أولاً.',
      });
      return;
    }

    const userRole = req.session.user.role;

    if (!rolesArray.includes(userRole)) {
      res.status(403).json({
        success: false,
        message: 'ممنوع الوصول. ليس لديك الصلاحيات الكافية لتنفيذ هذا الإجراء.',
      });
      return;
    }

    next();
  };
};