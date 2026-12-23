import { SESSION_COOKIE_NAME } from '../constants/auth.js';
import { asyncHandler } from '../modules/shared/http.js';
import * as service from '../services/auth.service.js';

export const login = asyncHandler(async (request, response) => {
  const user = await service.login(request.body as unknown);

  // Regenerate the session id on login to prevent session fixation.
  await new Promise<void>((resolve, reject) => {
    request.session.regenerate((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  request.session.user = { id: user.id, email: user.email };

  await new Promise<void>((resolve, reject) => {
    request.session.save((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

  response.json(user);
});


export const logout = asyncHandler(async (request, response) => {
  if (request.session) {
    await new Promise<void>((resolve, reject) => {
      request.session.destroy((error) => {
        if (error) reject(error);
        else resolve();
      });
    });
  }

  response.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  response.status(204).send();
});

export const me = asyncHandler(async (request, response) => {
  response.json(request.currentUser);
});
