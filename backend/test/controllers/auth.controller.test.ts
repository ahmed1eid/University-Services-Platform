import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { SESSION_COOKIE_NAME } from '../../src/constants/auth';
import * as service from '../../src/services/auth.service';
import { login, logout, me } from '../../src/controllers/auth.controller';

vi.mock('../../src/services/auth.service', () => ({
  login: vi.fn(),
  findActiveUser: vi.fn(),
  getCurrentUser: vi.fn(),
  hashPassword: vi.fn(),
}));

const mockedService = vi.mocked(service);


const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('Auth Controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('logs in, regenerates the session and stores the session user', async () => {
    const user = {
      id: 1,
      full_name: 'System Administrator',
      email: 'admin@university.edu',
      is_active: true,
      roles: [{ id: 1, name: 'admin' }],
      permissions: ['students:read'],
    };
    mockedService.login.mockResolvedValueOnce(user as any);

    const session = {
      user: undefined as unknown,
      regenerate: vi.fn((callback: (error?: unknown) => void) => callback()),
      save: vi.fn((callback: (error?: unknown) => void) => callback()),
    };
    const request = {
      body: { email: 'admin@university.edu', password: 'Admin@12345' },
      session,
    } as unknown as Request;
    const response = { json: vi.fn() } as unknown as Response;
    const next = vi.fn() as NextFunction;

    login(request, response, next);
    await flush();

    expect(mockedService.login).toHaveBeenCalledWith(request.body);
    expect(session.regenerate).toHaveBeenCalledTimes(1);
    expect(session.save).toHaveBeenCalledTimes(1);
    expect(session.user).toEqual({ id: 1, email: 'admin@university.edu' });
    expect(response.json).toHaveBeenCalledWith(user);
    expect(next).not.toHaveBeenCalled();
  });

  it('does not regenerate the session when credentials fail', async () => {
    const error = new Error('Invalid email or password.');
    mockedService.login.mockRejectedValueOnce(error);

    const session = {
      regenerate: vi.fn(),
      save: vi.fn(),
    };
    const request = {
      body: { email: 'admin@university.edu', password: 'wrong' },
      session,
    } as unknown as Request;
    const response = { json: vi.fn() } as unknown as Response;
    const next = vi.fn() as NextFunction;

    login(request, response, next);
    await flush();

    expect(session.regenerate).not.toHaveBeenCalled();
    expect(response.json).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(error);
  });

  it('destroys the session, clears the cookie and returns 204 on logout', async () => {
    const session = {
      destroy: vi.fn((callback: (error?: unknown) => void) => callback()),
    };
    const request = { session } as unknown as Request;
    const response = {
      clearCookie: vi.fn(),
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    } as unknown as Response;
    const next = vi.fn() as NextFunction;

    logout(request, response, next);
    await flush();

    expect(session.destroy).toHaveBeenCalledTimes(1);
    expect(response.clearCookie).toHaveBeenCalledWith(SESSION_COOKIE_NAME, { path: '/' });
    expect(response.status).toHaveBeenCalledWith(204);
    expect(response.send).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('passes a session destruction error to next', async () => {
    const error = new Error('store unavailable');
    const session = {
      destroy: vi.fn((callback: (error?: unknown) => void) => callback(error)),
    };
    const request = { session } as unknown as Request;
    const response = {
      clearCookie: vi.fn(),
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    } as unknown as Response;
    const next = vi.fn() as NextFunction;

    logout(request, response, next);
    await flush();

    expect(next).toHaveBeenCalledWith(error);
    expect(response.clearCookie).not.toHaveBeenCalled();
  });

  it('returns the current user from the authenticated request', async () => {
    const user = { id: 1, email: 'admin@university.edu' };
    const request = { currentUser: user } as unknown as Request;
    const response = { json: vi.fn() } as unknown as Response;
    const next = vi.fn() as NextFunction;

    me(request, response, next);
    await flush();

    expect(response.json).toHaveBeenCalledWith(user);
    expect(next).not.toHaveBeenCalled();
  });
});
