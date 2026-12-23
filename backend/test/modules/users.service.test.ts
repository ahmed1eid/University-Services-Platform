import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as rolesRepository from '../../src/modules/roles.repository';
import * as repository from '../../src/modules/users.repository';
import * as authService from '../../src/services/auth.service';
import * as service from '../../src/services/users.service';


vi.mock('../../src/modules/users.repository', () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  countActiveAdmins: vi.fn(),
}));

vi.mock('../../src/modules/roles.repository', () => ({
  findByName: vi.fn(),
  findByIds: vi.fn(),
}));

vi.mock('../../src/services/auth.service', () => ({
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 200,
  hashPassword: vi.fn(async (password: string) => `hashed:${password}`),
}));

const mockedRepository = vi.mocked(repository);
const mockedRoles = vi.mocked(rolesRepository);
const mockedAuth = vi.mocked(authService);

const adminRole = { id: 1, name: 'admin', description: '', is_system: true };
const staffRole = { id: 2, name: 'staff', description: '', is_system: false };

describe('Users Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists and gets users', async () => {
    const users = [{ id: 1, full_name: 'Admin', roles: [] }];
    mockedRepository.findAll.mockResolvedValueOnce(users as any);
    await expect(service.list()).resolves.toEqual(users);

    mockedRepository.findById.mockResolvedValueOnce(null);
    await expect(service.get(9)).rejects.toMatchObject({ status: 404 });
  });

  it('creates a user with a hashed password and assigned roles', async () => {
    const created = { id: 3, full_name: 'Registrar', roles: [] };
    mockedRoles.findByIds.mockResolvedValueOnce([staffRole] as any);
    mockedRepository.create.mockResolvedValueOnce(created as any);

    await expect(
      service.create({
        full_name: '  Registrar Test ',
        email: 'Registrar@Test.edu',
        password: 'Registrar@123',
        role_ids: [2, 2],
      }),
    ).resolves.toEqual(created);

    expect(mockedRoles.findByIds).toHaveBeenCalledWith([2]);
    expect(mockedAuth.hashPassword).toHaveBeenCalledWith('Registrar@123');
    expect(mockedRepository.create).toHaveBeenCalledWith({
      full_name: 'Registrar Test',
      email: 'registrar@test.edu',
      password_hash: 'hashed:Registrar@123',
      is_active: true,
      role_ids: [2],
    });
  });

  it('creates an active user with no roles by default', async () => {
    mockedRepository.create.mockResolvedValueOnce({ id: 4, roles: [] } as any);

    await service.create({
      full_name: 'No Role',
      email: 'norole@test.edu',
      password: 'Password123',
    });

    expect(mockedRoles.findByIds).not.toHaveBeenCalled();
    expect(mockedRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ is_active: true, role_ids: [] }),
    );
  });

  it('validates create input', async () => {
    await expect(service.create({})).rejects.toMatchObject({ status: 400 });
    await expect(
      service.create({ full_name: 'A', email: 'bad', password: 'Password123' }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.create({ full_name: 'A', email: 'a@b.co', password: 'short' }),
    ).rejects.toMatchObject({ status: 400 });
    mockedRoles.findByIds.mockResolvedValueOnce([]);
    await expect(
      service.create({
        full_name: 'A',
        email: 'a@b.co',
        password: 'Password123',
        role_ids: [2],
      }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.create({
        full_name: 'A',
        email: 'a@b.co',
        password: 'Password123',
        is_active: 'yes',
      }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      service.create({
        full_name: 'A',
        email: 'a@b.co',
        password: 'Password123',
        unknown: true,
      }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('prevents an administrator from deactivating their own account', async () => {
    mockedRepository.findById.mockResolvedValueOnce({
      id: 1,
      is_active: true,
      roles: [{ id: 1, name: 'admin' }],
    } as any);

    await expect(service.update(1, { is_active: false }, 1)).rejects.toMatchObject({
      status: 400,
    });
    expect(mockedRepository.update).not.toHaveBeenCalled();
  });

  it('prevents removing the last active administrator', async () => {
    mockedRoles.findByName.mockResolvedValueOnce(adminRole as any);
    mockedRepository.findById.mockResolvedValueOnce({
      id: 2,
      is_active: true,
      roles: [{ id: 1, name: 'admin' }],
    } as any);
    mockedRepository.countActiveAdmins.mockResolvedValueOnce(0);

    await expect(service.update(2, { role_ids: [] }, 1)).rejects.toMatchObject({
      status: 400,
    });
    expect(mockedRepository.update).not.toHaveBeenCalled();
  });

  it('updates user fields, optional password and roles', async () => {
    mockedRoles.findByName.mockResolvedValueOnce(adminRole as any);
    mockedRepository.findById.mockResolvedValueOnce({
      id: 2,
      is_active: true,
      roles: [{ id: 2, name: 'staff' }],
    } as any);
    mockedRoles.findByIds.mockResolvedValueOnce([staffRole] as any);
    const updated = { id: 2, full_name: 'New Name', roles: [] };
    mockedRepository.update.mockResolvedValueOnce(updated as any);

    await expect(
      service.update(
        2,
        { full_name: ' New Name ', password: 'NewPassword1', role_ids: [2] },
        1,
      ),
    ).resolves.toEqual(updated);

    expect(mockedAuth.hashPassword).toHaveBeenCalledWith('NewPassword1');
    expect(mockedRepository.update).toHaveBeenCalledWith(
      2,
      {
        full_name: 'New Name',
        email: undefined,
        password_hash: 'hashed:NewPassword1',
        is_active: undefined,
      },
      [2],
    );
  });

  it('validates update input and missing users', async () => {
    await expect(service.update(2, {})).rejects.toMatchObject({ status: 400 });

    mockedRepository.findById.mockResolvedValueOnce(null);
    await expect(service.update(99, { full_name: 'X' })).rejects.toMatchObject({
      status: 404,
    });

    mockedRepository.findById.mockResolvedValueOnce({
      id: 2,
      is_active: true,
      roles: [],
    } as any);
    mockedRoles.findByName.mockResolvedValueOnce(adminRole as any);
    mockedRepository.update.mockResolvedValueOnce(null);
    await expect(service.update(2, { full_name: 'X' })).rejects.toMatchObject({
      status: 404,
    });
  });

  it('prevents self-deletion and deleting the last active administrator', async () => {
    await expect(service.remove(1, 1)).rejects.toMatchObject({ status: 400 });
    expect(mockedRepository.findById).not.toHaveBeenCalled();

    mockedRepository.findById.mockResolvedValueOnce(null);
    await expect(service.remove(9, 1)).rejects.toMatchObject({ status: 404 });

    mockedRoles.findByName.mockResolvedValueOnce(adminRole as any);
    mockedRepository.findById.mockResolvedValueOnce({
      id: 2,
      is_active: true,
      roles: [{ id: 1, name: 'admin' }],
    } as any);
    mockedRepository.countActiveAdmins.mockResolvedValueOnce(0);
    await expect(service.remove(2, 1)).rejects.toMatchObject({ status: 400 });
    expect(mockedRepository.remove).not.toHaveBeenCalled();
  });

  it('deletes a regular user', async () => {
    mockedRoles.findByName.mockResolvedValueOnce(adminRole as any);
    mockedRepository.findById.mockResolvedValueOnce({
      id: 2,
      is_active: true,
      roles: [{ id: 2, name: 'staff' }],
    } as any);
    mockedRepository.remove.mockResolvedValueOnce(true);

    await expect(service.remove(2, 1)).resolves.toBeUndefined();

    mockedRoles.findByName.mockResolvedValueOnce(adminRole as any);
    mockedRepository.findById.mockResolvedValueOnce({
      id: 3,
      is_active: true,
      roles: [],
    } as any);
    mockedRepository.remove.mockResolvedValueOnce(false);
    await expect(service.remove(3, 1)).rejects.toMatchObject({ status: 404 });
  });
});
