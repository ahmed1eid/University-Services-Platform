
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { existsById } from '../../../src/modules/shared/CRUDS';
import * as repository from '../../../src/modules/enrollments.repository';
import {
  create,
  getCourseStudents,
  getStudentCourses,
  remove,
} from '../../../src/services/enrollments.service';


vi.mock('../../../src/modules/shared/CRUDS', () => ({
  existsById: vi.fn(),
}));

vi.mock('../../../src/modules/enrollments.repository', () => ({
  findStudentCourses: vi.fn(),
  findCourseStudents: vi.fn(),
  create: vi.fn(),
  remove: vi.fn(),
}));

const mockedExistsById = vi.mocked(existsById);

describe('enrollments.service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedExistsById.mockResolvedValue(true);
  });

  it('throws 404 when student does not exist', async () => {
    mockedExistsById.mockResolvedValue(false);

    await expect(getStudentCourses(1)).rejects.toMatchObject({
      status: 404,
      message: 'Student not found.',
    });

    expect(repository.findStudentCourses).not.toHaveBeenCalled();
  });

  it('throws 404 when course does not exist', async () => {
    mockedExistsById.mockResolvedValue(false);

    await expect(getCourseStudents(1)).rejects.toMatchObject({
      status: 404,
      message: 'Course not found.',
    });

    expect(repository.findCourseStudents).not.toHaveBeenCalled();
  });

  it('returns student courses when student exists', async () => {
    vi.mocked(repository.findStudentCourses).mockResolvedValue([]);

    const result = await getStudentCourses(1);

    expect(result).toEqual([]);
    expect(repository.findStudentCourses).toHaveBeenCalledWith(1);
  });

  it('returns course students when course exists', async () => {
    vi.mocked(repository.findCourseStudents).mockResolvedValue([]);

    const result = await getCourseStudents(1);

    expect(result).toEqual([]);
    expect(repository.findCourseStudents).toHaveBeenCalledWith(1);
  });

  it('throws 400 when student does not exist during enrollment', async () => {
    mockedExistsById
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);

    await expect(
      create({ student_id: 1, course_id: 2 })
    ).rejects.toMatchObject({
      status: 400,
      message: 'student_id does not reference an existing student.',
    });

    expect(repository.create).not.toHaveBeenCalled();
  });

  it('throws 400 when course does not exist during enrollment', async () => {
    mockedExistsById
      .mockResolvedValueOnce(true)
      .mockResolvedValueOnce(false);

    await expect(
      create({ student_id: 1, course_id: 2 })
    ).rejects.toMatchObject({
      status: 400,
      message: 'course_id does not reference an existing course.',
    });

    expect(repository.create).not.toHaveBeenCalled();
  });

  it('throws 404 when enrollment does not exist during deletion', async () => {
    vi.mocked(repository.remove).mockResolvedValue(false);

    await expect(remove(1, 2)).rejects.toMatchObject({
      status: 404,
      message: 'Enrollment not found.',
    });
  });
});
