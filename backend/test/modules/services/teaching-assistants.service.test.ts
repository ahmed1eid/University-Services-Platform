
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { existsById } from '../../../src/modules/shared/CRUDS';
import * as repository from '../../../src/modules/teaching-assistants.repository';
import {
  create,
  get,
  list,
  remove,
  update,
} from '../../../src/services/teaching-assistants.service';

vi.mock('../../../src/modules/shared/CRUDS', () => ({
  existsById: vi.fn(),
}));

vi.mock('../../../src/modules/teaching-assistants.repository', () => ({
  findAll: vi.fn(),
  findDetails: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

const mockedExistsById = vi.mocked(existsById);

describe('teaching-assistants.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedExistsById.mockResolvedValue(true);
  });

  it('lists teaching assistants by course', async () => {
    vi.mocked(repository.findAll).mockResolvedValue([]);

    const result = await list({ courseId: 2 });

    expect(result).toEqual([]);
    expect(repository.findAll).toHaveBeenCalledWith(2);
  });

  it('throws 404 when teaching assistant does not exist', async () => {
    vi.mocked(repository.findDetails).mockResolvedValue(null);

    await expect(get(1)).rejects.toMatchObject({
      status: 404,
      message: 'Teaching assistant not found.',
    });
  });

  it('throws 400 when course does not exist during creation', async () => {
    mockedExistsById.mockResolvedValue(false);

    await expect(
      create({
        full_name: 'Test Assistant',
        email: 'assistant@example.com',
        course_id: 1,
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

  it('throws 404 when teaching assistant does not exist during deletion', async () => {
    vi.mocked(repository.remove).mockResolvedValue(false);

    await expect(remove(1)).rejects.toMatchObject({
      status: 404,
      message: 'Teaching assistant not found.',
    });
  });
});
