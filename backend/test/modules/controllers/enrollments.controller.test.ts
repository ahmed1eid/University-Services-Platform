
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import * as service from '../../../src/services/enrollments.service';
import {
  createEnrollment,
  deleteEnrollment,
  getStudentCourses,
  getCourseStudents,
} from '../../../src/controllers/enrollments.controller';


vi.mock('../../../src/services/enrollments.service', () => ({
  create: vi.fn(),
  remove: vi.fn(),
  getStudentCourses: vi.fn(),
  getCourseStudents: vi.fn(),
}));

const mockedService = vi.mocked(service);

function createMocks(query = {}, params = {}, body = {}) {
  const request = {
    query,
    params,
    body,
  } as unknown as Request;

  const response = {
    json: vi.fn().mockReturnThis(),
    status: vi.fn().mockReturnThis(),
    send: vi.fn().mockReturnThis(),
  } as unknown as Response;

  const next = vi.fn() as NextFunction;

  return { request, response, next };
}

async function waitForController() {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('enrollments.controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates an enrollment with status 201', async () => {
    const enrollment = { student_id: 1, course_id: 2 };
    mockedService.create.mockResolvedValue(enrollment as any);

    const { request, response, next } = createMocks({}, {}, enrollment);

    await createEnrollment(request, response, next);
    await waitForController();

    expect(mockedService.create).toHaveBeenCalledWith(enrollment);
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith(enrollment);
    expect(next).not.toHaveBeenCalled();
  });

  it('deletes an enrollment with status 204', async () => {
    mockedService.remove.mockResolvedValue(undefined);

    const { request, response, next } = createMocks(
      {},
      { studentId: '1', courseId: '2' }
    );

    await deleteEnrollment(request, response, next);
    await waitForController();

    expect(mockedService.remove).toHaveBeenCalledWith(1, 2);
    expect(response.status).toHaveBeenCalledWith(204);
    expect(response.send).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('gets courses for a student', async () => {
    const courses = [{ id: 2, name: 'Test Course' }];
    mockedService.getStudentCourses.mockResolvedValue(courses as any);

    const { request, response, next } = createMocks(
      {},
      { studentId: '1' }
    );

    await getStudentCourses(request, response, next);
    await waitForController();

    expect(mockedService.getStudentCourses).toHaveBeenCalledWith(1);
    expect(response.json).toHaveBeenCalledWith(courses);
    expect(next).not.toHaveBeenCalled();
  });

  it('gets students for a course', async () => {
    const students = [{ id: 1, full_name: 'Test Student' }];
    mockedService.getCourseStudents.mockResolvedValue(students as any);

    const { request, response, next } = createMocks(
      {},
      { courseId: '2' }
    );

    await getCourseStudents(request, response, next);
    await waitForController();

    expect(mockedService.getCourseStudents).toHaveBeenCalledWith(2);
    expect(response.json).toHaveBeenCalledWith(students);
    expect(next).not.toHaveBeenCalled();
  });
});
