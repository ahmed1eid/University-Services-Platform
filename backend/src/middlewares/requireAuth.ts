import { Request, Response, NextFunction } from 'express';
import { SESSION_COOKIE_NAME } from '../constants/auth.js';
import { AppError } from '../modules/shared/errors.js';
import { asyncHandler } from '../modules/shared/http.js';
import * as authService from '../services/auth.service.js';

export const requireAuth = asyncHandler(
  async (request: Request, response: Response, next: NextFunction) => {
    const sessionUser = request.session?.user;

    if (!sessionUser) {
      throw new AppError(401, 'Authentication required. Please sign in.');
    }

    const user = await authService.findActiveUser(sessionUser.id);


    if (!user) {
      await new Promise<void>((resolve) => {
        request.session.destroy(() => resolve());
      });
      response.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
      throw new AppError(401, 'Authentication required. Please sign in.');
    }

    request.currentUser = user;
    next();
  },
);
