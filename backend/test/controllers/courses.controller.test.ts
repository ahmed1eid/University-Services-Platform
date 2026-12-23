import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import * as service from '../../src/services/courses.service';

import {
  listCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../../src/controllers/courses.controller';

vi.mock('../../src/services/courses.service', () => ({
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

const mockedService = vi.mocked(service);

describe('Courses Controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists courses with filters', async () => {
    const courses = [
      {
        id: 1,
        name: 'Programming',
        code: 'CS101',
        level: 1,
        department_id: 1,
        doctor_id: 2,
      },
    ];

    mockedService.list.mockResolvedValueOnce(courses as any);

    const request = {
      query: {
        departmentId: '1',
        level: '1',
        doctorId: '2',
      },
    } as unknown as Request;

    const response = {
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    listCourses(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.list).toHaveBeenCalledWith({
      departmentId: 1,
      level: 1,
      doctorId: 2,
    });
    expect(response.json).toHaveBeenCalledWith(courses);
    expect(next).not.toHaveBeenCalled();
  });

  it('gets a course by ID', async () => {
    const course = {
      id: 1,
      name: 'Programming',
      code: 'CS101',
    };

    mockedService.get.mockResolvedValueOnce(course as any);

    const request = {
      params: { id: '1' },
    } as unknown as Request;

    const response = {
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    getCourse(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.get).toHaveBeenCalledWith(1);
    expect(response.json).toHaveBeenCalledWith(course);
    expect(next).not.toHaveBeenCalled();
  });

  it('creates a course and returns status 201', async () => {
    const input = {
      name: 'Programming',
      code: 'CS101',
      level: 1,
      departmentId: 1,
      doctorId: 2,
    };

    const course = {
      id: 1,
      ...input,
    };

    mockedService.create.mockResolvedValueOnce(course as any);

    const request = {
      body: input,
    } as unknown as Request;

    const response = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    createCourse(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.create).toHaveBeenCalledWith(input);
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith(course);
    expect(next).not.toHaveBeenCalled();
  });

  it('updates a course', async () => {
    const input = {
      name: 'Updated Programming',
    };

    const course = {
      id: 1,
      name: 'Updated Programming',
      code: 'CS101',
    };

    mockedService.update.mockResolvedValueOnce(course as any);

    const request = {
      params: { id: '1' },
      body: input,
    } as unknown as Request;

    const response = {
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    updateCourse(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.update).toHaveBeenCalledWith(1, input);
    expect(response.json).toHaveBeenCalledWith(course);
    expect(next).not.toHaveBeenCalled();
  });

  it('deletes a course and returns status 204', async () => {
    mockedService.remove.mockResolvedValueOnce(undefined);

    const request = {
      params: { id: '1' },
    } as unknown as Request;

    const response = {
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    deleteCourse(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.remove).toHaveBeenCalledWith(1);
    expect(response.status).toHaveBeenCalledWith(204);
    expect(response.send).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('passes service errors to next', async () => {
    const error = new Error('Course not found.');

    mockedService.get.mockRejectedValueOnce(error);

    const request = {
      params: { id: '999' },
    } as unknown as Request;

    const response = {} as Response;
    const next = vi.fn() as NextFunction;

    getCourse(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(next).toHaveBeenCalledWith(error);
  });

  it('passes validation errors to next', async () => {
    const request = {
      params: { id: 'invalid' },
    } as unknown as Request;

    const response = {} as Response;
    const next = vi.fn() as NextFunction;

    getCourse(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
      }),
    );
  });
});