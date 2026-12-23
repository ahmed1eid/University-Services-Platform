import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as repository from '../../src/modules/permissions.repository';
import * as service from '../../src/services/permissions.service';

vi.mock('../../src/modules/permissions.repository', () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
  findByCode: vi.fn(),
  findByIds: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  assignToRoleByName: vi.fn(),
}));

const mockedRepository = vi.mocked(repository);

describe('Permissions Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists permissions', async () => {
    const permissions = [{ id: 1, code: 'students:read', description: '' }];
    mockedRepository.findAll.mockResolvedValueOnce(permissions as any);

    await expect(service.list()).resolves.toEqual(permissions);
  });

  it('creates a permission and grants it to the admin role', async () => {
    const created = { id: 36, code: 'reports:read', description: 'View reports' };
    mockedRepository.create.mockResolvedValueOnce(created);

    await expect(
      service.create({ code: 'Reports:Read', description: '  View reports  ' }),
    ).resolves.toEqual(created);

    expect(mockedRepository.create).toHaveBeenCalledWith({
      code: 'reports:read',
      description: 'View reports',
    });
    expect(mockedRepository.assignToRoleByName).toHaveBeenCalledWith('admin', 36);
  });

  it('rejects an invalid permission code format', async () => {
    await expect(service.create({ code: 'read reports' })).rejects.toMatchObject({
      status: 400,
    });
    await expect(service.create({ code: 'reports' })).rejects.toMatchObject({ status: 400 });
    await expect(service.create({ code: 'Reports:Read!' })).rejects.toMatchObject({
      status: 400,
    });
  });

  it('requires a non-empty code and rejects unknown fields', async () => {
    await expect(service.create({ code: '   ' })).rejects.toMatchObject({ status: 400 });
    await expect(
      service.create({ code: 'reports:read', extra: true }),
    ).rejects.toMatchObject({ status: 400 });
    expect(mockedRepository.create).toHaveBeenCalledTimes(0);
  });

  it('gets a permission or throws 404', async () => {
    mockedRepository.findById.mockResolvedValueOnce(null);
    await expect(service.get(99)).rejects.toMatchObject({ status: 404 });

    const permission = { id: 1, code: 'students:read', description: '' };
    mockedRepository.findById.mockResolvedValueOnce(permission as any);
    await expect(service.get(1)).resolves.toEqual(permission);
  });

  it('updates only the description', async () => {
    const updated = { id: 1, code: 'students:read', description: 'Read students' };
    mockedRepository.update.mockResolvedValueOnce(updated);

    await expect(service.update(1, { description: 'Read students' })).resolves.toEqual(updated);
    expect(mockedRepository.update).toHaveBeenCalledWith(1, { description: 'Read students' });

    await expect(service.update(2, { description: 'x' })).rejects.toMatchObject({ status: 404 });
    await expect(service.update(1, {})).rejects.toMatchObject({ status: 400 });
    await expect(service.update(1, { code: 'x:y' })).rejects.toMatchObject({ status: 400 });
  });

  it('removes a permission or throws 404', async () => {
    mockedRepository.remove.mockResolvedValueOnce(false);
    await expect(service.remove(99)).rejects.toMatchObject({ status: 404 });

    mockedRepository.remove.mockResolvedValueOnce(true);
    await expect(service.remove(1)).resolves.toBeUndefined();
  });
});
