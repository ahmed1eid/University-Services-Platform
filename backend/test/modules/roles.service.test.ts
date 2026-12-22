import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as permissionsRepository from '../../src/modules/permissions.repository';
import * as repository from '../../src/modules/roles.repository';
import * as service from '../../src/services/roles.service';

vi.mock('../../src/modules/roles.repository', () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findByIds: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

vi.mock('../../src/modules/permissions.repository', () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
  findByIds: vi.fn(),
}));

const mockedRepository = vi.mocked(repository);
const mockedPermissions = vi.mocked(permissionsRepository);

describe('Roles Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists roles with permissions', async () => {
    const roles = [{ id: 1, name: 'admin', permissions: [] }];
    mockedRepository.findAll.mockResolvedValueOnce(roles as any);
    await expect(service.list()).resolves.toEqual(roles);
  });

  it('gets a role or throws 404', async () => {
    mockedRepository.findById.mockResolvedValueOnce(null);
    await expect(service.get(9)).rejects.toMatchObject({ status: 404 });
  });

  it('creates a role with deduplicated, validated permissions', async () => {
    const created = { id: 2, name: 'registrar', permissions: [] };
    mockedPermissions.findByIds.mockResolvedValueOnce([{ id: 1 }, { id: 2 }] as any);
    mockedRepository.create.mockResolvedValueOnce(created as any);

    await expect(
      service.create({
        name: 'Registrar',
        description: '  Handles enrollment  ',
        permission_ids: [1, 2, 2],
      }),
    ).resolves.toEqual(created);

    expect(mockedPermissions.findByIds).toHaveBeenCalledWith([1, 2]);
    expect(mockedRepository.create).toHaveBeenCalledWith({
      name: 'registrar',
      description: 'Handles enrollment',
      is_system: false,
      permission_ids: [1, 2],
    });
  });

  it('accepts Arabic and multi-word custom role names', async () => {
    const created = { id: 3, name: 'مشرف شؤون الطلاب', permissions: [] };
    mockedPermissions.findByIds.mockResolvedValueOnce([{ id: 1 }] as any);
    mockedRepository.create.mockResolvedValueOnce(created as any);

    await expect(
      service.create({
        name: '  مشرف شؤون الطلاب ',
        description: 'إدارة شؤون الطلاب',
        permission_ids: [1],
      }),
    ).resolves.toEqual(created);

    expect(mockedRepository.create).toHaveBeenCalledWith({
      name: 'مشرف شؤون الطلاب',
      description: 'إدارة شؤون الطلاب',
      is_system: false,
      permission_ids: [1],
    });
  });

  it('rejects invalid role names, the reserved admin name and unknown permissions', async () => {
    await expect(service.create({ name: 'Registrar!' })).rejects.toMatchObject({ status: 400 });
    await expect(service.create({ name: 'admin' })).rejects.toMatchObject({ status: 400 });
    await expect(
      service.create({ name: 'staff', permission_ids: 'nope' }),
    ).rejects.toMatchObject({ status: 400 });

    mockedPermissions.findByIds.mockResolvedValueOnce([{ id: 1 }] as any);
    await expect(
      service.create({ name: 'staff', permission_ids: [1, 2] }),
    ).rejects.toMatchObject({ status: 400 });
    expect(mockedRepository.create).not.toHaveBeenCalled();
  });

  it('keeps every permission on the system admin role during update', async () => {
    mockedRepository.findById.mockResolvedValueOnce({
      id: 1,
      name: 'admin',
      description: 'Admin',
      is_system: true,
      permissions: [],
    } as any);
    mockedPermissions.findAll.mockResolvedValueOnce([
      { id: 1 },
      { id: 2 },
      { id: 3 },
    ] as any);
    const updated = { id: 1, name: 'admin', permissions: [] };
    mockedRepository.update.mockResolvedValueOnce(updated as any);

    await expect(service.update(1, { description: 'Updated' })).resolves.toEqual(updated);

    expect(mockedRepository.update).toHaveBeenCalledWith(
      1,
      { name: undefined, description: 'Updated' },
      [1, 2, 3],
    );
  });

  it('protects system role names and the reserved admin name', async () => {
    mockedRepository.findById.mockResolvedValueOnce({
      id: 1,
      name: 'admin',
      is_system: true,
      permissions: [],
    } as any);
    await expect(service.update(1, { name: 'superadmin' })).rejects.toMatchObject({
      status: 400,
    });

    mockedRepository.findById.mockResolvedValueOnce({
      id: 2,
      name: 'staff',
      is_system: false,
      permissions: [],
    } as any);
    await expect(service.update(2, { name: 'admin' })).rejects.toMatchObject({ status: 400 });
  });

  it('updates a custom role permissions', async () => {
    mockedRepository.findById.mockResolvedValueOnce({
      id: 2,
      name: 'staff',
      description: '',
      is_system: false,
      permissions: [],
    } as any);
    mockedPermissions.findByIds.mockResolvedValueOnce([{ id: 1 }, { id: 2 }] as any);
    const updated = { id: 2, name: 'staff', permissions: [] };
    mockedRepository.update.mockResolvedValueOnce(updated as any);

    await expect(service.update(2, { permission_ids: [1, 2] })).resolves.toEqual(updated);
    expect(mockedRepository.update).toHaveBeenCalledWith(
      2,
      { name: undefined, description: undefined },
      [1, 2],
    );
  });

  it('validates update input and not-found roles', async () => {
    const staff = {
      id: 2,
      name: 'staff',
      is_system: false,
      permissions: [],
    };
    mockedRepository.findById.mockResolvedValueOnce(null);
    await expect(service.update(99, { description: 'x' })).rejects.toMatchObject({
      status: 404,
    });

    mockedRepository.findById.mockResolvedValueOnce(staff as any);
    await expect(service.update(2, {})).rejects.toMatchObject({ status: 400 });

    mockedRepository.findById.mockResolvedValueOnce(staff as any);
    await expect(service.update(2, { permission_ids: [-1] })).rejects.toMatchObject({
      status: 400,
    });

    mockedRepository.findById.mockResolvedValueOnce(staff as any);
    mockedRepository.update.mockResolvedValueOnce(null);
    await expect(service.update(2, { description: 'x' })).rejects.toMatchObject({
      status: 404,
    });
  });

  it('prevents deleting system roles and removes custom roles', async () => {
    mockedRepository.findById.mockResolvedValueOnce({
      id: 1,
      name: 'admin',
      is_system: true,
      permissions: [],
    } as any);
    await expect(service.remove(1)).rejects.toMatchObject({ status: 400 });
    expect(mockedRepository.remove).not.toHaveBeenCalled();

    mockedRepository.findById.mockResolvedValueOnce(null);
    await expect(service.remove(99)).rejects.toMatchObject({ status: 404 });

    mockedRepository.findById.mockResolvedValueOnce({
      id: 2,
      name: 'staff',
      is_system: false,
      permissions: [],
    } as any);
    mockedRepository.remove.mockResolvedValueOnce(false);
    await expect(service.remove(2)).rejects.toMatchObject({ status: 404 });

    mockedRepository.findById.mockResolvedValueOnce({
      id: 2,
      name: 'staff',
      is_system: false,
      permissions: [],
    } as any);
    mockedRepository.remove.mockResolvedValueOnce(true);
    await expect(service.remove(2)).resolves.toBeUndefined();
  });
});
