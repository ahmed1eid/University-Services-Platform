import { Request, Response, NextFunction } from 'express';

export const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.session || !req.session.user) {
    res.status(401).json({
      success: false,
      message: 'غير مصرح لك بالوصول. يرجى تسجيل الدخول أولاً.',
    });
    return;
  }

  next();
};
