import { beforeEach, describe, expect, it, vi } from 'vitest';
import { existsById } from '../../src/modules/shared/CRUDS';
import { AppError } from '../../src/modules/shared/errors';
import * as repository from '../../src/modules/courses.repository';
import * as service from '../../src/services/courses.service';

vi.mock('../../src/modules/shared/CRUDS', () => ({
  existsById: vi.fn(),
}));

vi.mock('../../src/modules/courses.repository', () => ({
  findAll: vi.fn(),
  findDetails: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

const mockedExistsById = vi.mocked(existsById);
const mockedRepository = vi.mocked(repository);

describe('Courses Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists courses', async () => {
    const courses = [{ id: 1, name: 'Algorithms', code: 'CS201' }];
    mockedRepository.findAll.mockResolvedValueOnce(courses as any);

    await expect(service.list({} as any)).resolves.toEqual(courses);
    expect(mockedRepository.findAll).toHaveBeenCalledWith({});
  });

  it('throws 404 when course is not found', async () => {
    mockedRepository.findDetails.mockResolvedValueOnce(null);

    await expect(service.get(999)).rejects.toMatchObject({
      status: 404,
      message: 'Course not found.',
    });
  });

  it('creates a course with valid department and doctor', async () => {
    const course = { id: 1, name: 'Algorithms', code: 'CS201' };
    mockedExistsById
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(true);
    mockedRepository.create.mockResolvedValueOnce(course as any);

    await expect(
      service.create({
        name: ' Algorithms ',
        code: ' CS201 ',
        level: 2,
        department_id: 1,
        doctor_id: 10,
      })
    ).resolves.toEqual(course);

    expect(mockedRepository.create).toHaveBeenCalledWith({
      name: 'Algorithms',
      code: 'CS201',
      level: 2,
      department_id: 1,
      doctor_id: 10,
    });
  });

  it('rejects a course with a non-existing department', async () => {
    mockedExistsById.mockResolvedValueOnce(false);

    await expect(
      service.create({
        name: 'Algorithms',
        code: 'CS201',
        level: 2,
        department_id: 999,
      })
    ).rejects.toMatchObject({
      status: 400,
      message: 'department_id does not reference an existing department.',
    });
  });

  it('rejects a course with a non-existing doctor', async () => {
    mockedExistsById
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);

    await expect(
      service.create({
        name: 'Algorithms',
        code: 'CS201',
        level: 2,
        department_id: 1,
        doctor_id: 999,
      })
    ).rejects.toMatchObject({
      status: 400,
      message: 'doctor_id does not reference an existing doctor.',
    });
  });

  it('rejects unexpected fields when creating a course', async () => {
    await expect(
      service.create({
        name: 'Algorithms',
        code: 'CS201',
        level: 2,
        department_id: 1,
        extra: true,
      })
    ).rejects.toBeInstanceOf(AppError);
  });

  it('rejects empty update input', async () => {
    await expect(service.update(1, {})).rejects.toMatchObject({
      status: 400,
      message: 'At least one field must be provided.',
    });
  });

  it('rejects an update with a non-existing doctor', async () => {
    mockedExistsById.mockResolvedValueOnce(false);

    await expect(
      service.update(1, { doctor_id: 999 })
    ).rejects.toMatchObject({
      status: 400,
      message: 'doctor_id does not reference an existing doctor.',
    });
  });

  it('updates a course', async () => {
    const course = { id: 1, name: 'Advanced Algorithms', code: 'CS201' };
    mockedRepository.update.mockResolvedValueOnce(course as any);

    await expect(
      service.update(1, { name: 'Advanced Algorithms' })
    ).resolves.toEqual(course);

    expect(mockedRepository.update).toHaveBeenCalledWith(1, {
      name: 'Advanced Algorithms',
      code: undefined,
      level: undefined,
      doctor_id: undefined,
    });
  });

  it('throws 404 when deleting a missing course', async () => {
    mockedRepository.remove.mockResolvedValueOnce(false);

    await expect(service.remove(999)).rejects.toMatchObject({
      status: 404,
      message: 'Course not found.',
    });
  });

  it('deletes an existing course', async () => {
    mockedRepository.remove.mockResolvedValueOnce(true);

    await expect(service.remove(1)).resolves.toBeUndefined();
  });
});