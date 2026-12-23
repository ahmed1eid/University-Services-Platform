import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../src/modules/shared/errors';
import * as repository from '../../src/modules/departments.repository';
import * as service from '../../src/services/departments.service';

vi.mock('../../src/modules/departments.repository', () => ({
  findAll: vi.fn(),
  findDetails: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

const mockedRepository = vi.mocked(repository);

describe('Departments Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists departments', async () => {
    const departments = [{ id: 1, name: 'Computer Science', code: 'CS' }];
    mockedRepository.findAll.mockResolvedValueOnce(departments as any);

    await expect(service.list({ code: 'CS' })).resolves.toEqual(departments);
    expect(mockedRepository.findAll).toHaveBeenCalledWith('CS');
  });

  it('throws 404 when department is not found', async () => {
    mockedRepository.findDetails.mockResolvedValueOnce(null);

    await expect(service.get(999)).rejects.toMatchObject({
      status: 404,
      message: 'Department not found.',
    });
  });

  it('creates a department with valid input', async () => {
    const department = { id: 1, name: 'Computer Science', code: 'CS' };
    mockedRepository.create.mockResolvedValueOnce(department as any);

    await expect(
      service.create({ name: ' Computer Science ', code: ' CS ' })
    ).resolves.toEqual(department);

    expect(mockedRepository.create).toHaveBeenCalledWith({
      name: 'Computer Science',
      code: 'CS',
    });
  });

  it('rejects unexpected fields when creating a department', async () => {
    await expect(
      service.create({ name: 'Computer Science', code: 'CS', extra: true })
    ).rejects.toBeInstanceOf(AppError);
  });

  it('rejects empty update input', async () => {
    await expect(service.update(1, {})).rejects.toMatchObject({
      status: 400,
      message: 'At least one field must be provided.',
    });
  });

  it('updates a department', async () => {
    const department = { id: 1, name: 'Updated CS', code: 'CS' };
    mockedRepository.update.mockResolvedValueOnce(department as any);

    await expect(
      service.update(1, { name: 'Updated CS' })
    ).resolves.toEqual(department);

    expect(mockedRepository.update).toHaveBeenCalledWith(1, {
      name: 'Updated CS',
      code: undefined,
    });
  });

  it('throws 404 when deleting a missing department', async () => {
    mockedRepository.remove.mockResolvedValueOnce(false);

    await expect(service.remove(999)).rejects.toMatchObject({
      status: 404,
      message: 'Department not found.',
    });
  });

  it('deletes an existing department', async () => {
    mockedRepository.remove.mockResolvedValueOnce(true);

    await expect(service.remove(1)).resolves.toBeUndefined();
  });
});