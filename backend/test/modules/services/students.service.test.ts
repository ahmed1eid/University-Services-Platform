
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { existsById } from '../../../src/modules/shared/CRUDS';
import * as repository from '../../../src/modules/students.repository';
import {
  create,
  get,
  list,
  remove,
  update,
} from '../../../src/services/students.service';

vi.mock('../../../src/modules/shared/CRUDS', () => ({
  existsById: vi.fn(),
}));

vi.mock('../../../src/modules/students.repository', () => ({
  findAll: vi.fn(),
  findDetails: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

const mockedExistsById = vi.mocked(existsById);

describe('students.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedExistsById.mockResolvedValue(true);
  });

  it('lists students', async () => {
    vi.mocked(repository.findAll).mockResolvedValue([]);

    const result = await list({});

    expect(result).toEqual([]);
    expect(repository.findAll).toHaveBeenCalledWith({});
  });

  it('throws 404 when student does not exist', async () => {
    vi.mocked(repository.findDetails).mockResolvedValue(null);

    await expect(get(1)).rejects.toMatchObject({
      status: 404,
      message: 'Student not found.',
    });
  });

  it('throws 400 when department does not exist during creation', async () => {
    mockedExistsById.mockResolvedValue(false);

    await expect(
      create({
        full_name: 'Test Student',
        student_code: '2026001',
        email: 'test@example.com',
        level: 2,
        department_id: 1,
      })
    ).rejects.toMatchObject({
      status: 400,
    });

    expect(repository.create).not.toHaveBeenCalled();
  });

  it('throws 400 when update has no fields', async () => {
    await expect(update(1, {})).rejects.toMatchObject({
      status: 400,
      message: 'At least one field must be provided.',
    });
  });

  it('throws 404 when student does not exist during deletion', async () => {
    vi.mocked(repository.remove).mockResolvedValue(false);

    await expect(remove(1)).rejects.toMatchObject({
      status: 404,
      message: 'Student not found.',
    });
  });
});
