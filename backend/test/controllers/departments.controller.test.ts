import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import * as service from '../../src/services/departments.service';

import {
  listDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../../src/controllers/departments.controller';

vi.mock('../../src/services/departments.service', () => ({
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

const mockedService = vi.mocked(service);

describe('Departments Controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists departments', async () => {
    const departments = [
      { id: 1, name: 'Computer Science', code: 'CS' },
    ];

    mockedService.list.mockResolvedValueOnce(departments as any);

    const request = {
      query: { code: 'CS' },
    } as unknown as Request;

    const response = {
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    listDepartments(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.list).toHaveBeenCalledWith({ code: 'CS' });
    expect(response.json).toHaveBeenCalledWith(departments);
    expect(next).not.toHaveBeenCalled();
  });

  it('gets a department by ID', async () => {
    const department = {
      id: 1,
      name: 'Computer Science',
      code: 'CS',
    };

    mockedService.get.mockResolvedValueOnce(department as any);

    const request = {
      params: { id: '1' },
    } as unknown as Request;

    const response = {
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    getDepartment(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.get).toHaveBeenCalledWith(1);
    expect(response.json).toHaveBeenCalledWith(department);
    expect(next).not.toHaveBeenCalled();
  });

  it('creates a department and returns status 201', async () => {
    const input = {
      name: 'Computer Science',
      code: 'CS',
    };

    const department = {
      id: 1,
      ...input,
    };

    mockedService.create.mockResolvedValueOnce(department as any);

    const request = {
      body: input,
    } as unknown as Request;

    const response = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    createDepartment(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.create).toHaveBeenCalledWith(input);
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith(department);
    expect(next).not.toHaveBeenCalled();
  });

  it('updates a department', async () => {
    const input = {
      name: 'Updated Computer Science',
    };

    const department = {
      id: 1,
      name: 'Updated Computer Science',
      code: 'CS',
    };

    mockedService.update.mockResolvedValueOnce(department as any);

    const request = {
      params: { id: '1' },
      body: input,
    } as unknown as Request;

    const response = {
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    updateDepartment(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.update).toHaveBeenCalledWith(1, input);
    expect(response.json).toHaveBeenCalledWith(department);
    expect(next).not.toHaveBeenCalled();
  });

  it('deletes a department and returns status 204', async () => {
    mockedService.remove.mockResolvedValueOnce(undefined);

    const request = {
      params: { id: '1' },
    } as unknown as Request;

    const response = {
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    deleteDepartment(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.remove).toHaveBeenCalledWith(1);
    expect(response.status).toHaveBeenCalledWith(204);
    expect(response.send).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('passes service errors to next', async () => {
    const error = new Error('Department not found.');

    mockedService.get.mockRejectedValueOnce(error);

    const request = {
      params: { id: '999' },
    } as unknown as Request;

    const response = {} as Response;
    const next = vi.fn() as NextFunction;

    getDepartment(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(next).toHaveBeenCalledWith(error);
  });

  it('passes validation errors to next', async () => {
    const request = {
      params: { id: 'invalid' },
    } as unknown as Request;

    const response = {} as Response;
    const next = vi.fn() as NextFunction;

    getDepartment(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(next).toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
      }),
    );
  });
});