import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextFunction, Request, Response } from 'express';
import * as authService from '../../src/services/auth.service';
import { requireAuth } from '../../src/middlewares/requireAuth';
import { requirePermission } from '../../src/middlewares/requirePermission';
import { requireRole } from '../../src/middlewares/requireRole';

vi.mock('../../src/services/auth.service', () => ({
  findActiveUser: vi.fn(),
}));

const mockedAuthService = vi.mocked(authService);

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function makeUser(overrides: Record<string, unknown> = {}) {
  return {
    id: 1,
    full_name: 'Test User',
    email: 'user@university.edu',
    is_active: true,
    roles: [{ id: 2, name: 'staff' }],
    permissions: ['students:read'],
    ...overrides,
  };
}

function makeResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
    clearCookie: vi.fn(),
  };
}

describe('requireAuth middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects requests without a session user with 401', async () => {
    const request = { session: {} } as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requireAuth(request, response as unknown as Response, next);
    await flush();

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 401 }));
    expect(mockedAuthService.findActiveUser).not.toHaveBeenCalled();
  });

  it('loads the active user and attaches it to the request', async () => {
    const user = makeUser();
    mockedAuthService.findActiveUser.mockResolvedValueOnce(user as any);

    const request = { session: { user: { id: 1, email: user.email } } } as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requireAuth(request, response as unknown as Response, next);
    await flush();

    expect(mockedAuthService.findActiveUser).toHaveBeenCalledWith(1);
    expect(request.currentUser).toEqual(user);
    expect(next).toHaveBeenCalledWith();
  });

  it('destroys the session when the user was deleted or deactivated', async () => {
    mockedAuthService.findActiveUser.mockResolvedValueOnce(null);

    const session = {
      user: { id: 1, email: 'user@university.edu' },
      destroy: vi.fn((callback: () => void) => callback()),
    };
    const request = { session } as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requireAuth(request, response as unknown as Response, next);
    await flush();

    expect(session.destroy).toHaveBeenCalledTimes(1);
    expect(response.clearCookie).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 401 }));
  });
});

describe('requirePermission middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 when no authenticated user is attached', () => {
    const request = {} as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requirePermission('students:read')(request, response as unknown as Response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.json).toHaveBeenCalledWith({ error: expect.any(String) });
    expect(next).not.toHaveBeenCalled();
  });

  it('allows a user holding the required permission', () => {
    const request = { currentUser: makeUser() } as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requirePermission('students:read')(request, response as unknown as Response, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  it('allows an administrator without listing every permission', () => {
    const request = {
      currentUser: makeUser({
        roles: [{ id: 1, name: 'admin' }],
        permissions: [],
      }),
    } as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requirePermission('users:delete')(request, response as unknown as Response, next);

    expect(next).toHaveBeenCalledWith();
  });

  it('allows when any permission in a list is granted', () => {
    const request = { currentUser: makeUser() } as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requirePermission(['courses:read', 'students:read'])(
      request,
      response as unknown as Response,
      next,
    );

    expect(next).toHaveBeenCalledWith();
  });

  it('returns 403 when the permission is missing', () => {
    const request = { currentUser: makeUser() } as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requirePermission('students:delete')(request, response as unknown as Response, next);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith({ error: expect.any(String) });
    expect(next).not.toHaveBeenCalled();
  });
});

describe('requireRole middleware', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns 401 without a user', () => {
    const request = {} as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requireRole('admin')(request, response as unknown as Response, next);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('allows matching roles and administrators', () => {
    const staffRequest = { currentUser: makeUser() } as unknown as Request;
    const adminRequest = {
      currentUser: makeUser({ roles: [{ id: 1, name: 'admin' }] }),
    } as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requireRole(['staff', 'doctor'])(staffRequest, response as unknown as Response, next);
    requireRole('doctor')(adminRequest, response as unknown as Response, next);

    expect(next).toHaveBeenCalledTimes(2);
  });

  it('returns 403 for a missing role', () => {
    const request = { currentUser: makeUser() } as unknown as Request;
    const response = makeResponse();
    const next = vi.fn() as NextFunction;

    requireRole('doctor')(request, response as unknown as Response, next);

    expect(response.status).toHaveBeenCalledWith(403);
    expect(response.json).toHaveBeenCalledWith({ error: expect.any(String) });
    expect(next).not.toHaveBeenCalled();
  });
});
