import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import * as service from '../../src/services/doctors.service';

import {
  listDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} from '../../src/controllers/doctors.controller';

vi.mock('../../src/services/doctors.service', () => ({
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

const mockedService = vi.mocked(service);

describe('Doctors Controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists doctors with department filter', async () => {
    const doctors = [
      {
        id: 1,
        full_name: 'Dr. Ahmed',
        email: 'ahmed@nu.edu.eg',
        department_id: 1,
      },
    ];

    mockedService.list.mockResolvedValueOnce(doctors as any);

    const request = {
      query: { departmentId: '1' },
    } as unknown as Request;

    const response = {
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    listDoctors(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.list).toHaveBeenCalledWith({
      departmentId: 1,
    });
    expect(response.json).toHaveBeenCalledWith(doctors);
    expect(next).not.toHaveBeenCalled();
  });

  it('gets a doctor by ID', async () => {
    const doctor = {
      id: 1,
      full_name: 'Dr. Ahmed',
      email: 'ahmed@nu.edu.eg',
      department_id: 1,
    };

    mockedService.get.mockResolvedValueOnce(doctor as any);

    const request = {
      params: { id: '1' },
    } as unknown as Request;

    const response = {
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    getDoctor(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.get).toHaveBeenCalledWith(1);
    expect(response.json).toHaveBeenCalledWith(doctor);
    expect(next).not.toHaveBeenCalled();
  });

  it('creates a doctor and returns status 201', async () => {
    const input = {
      fullName: 'Dr. Ahmed',
      email: 'ahmed@nu.edu.eg',
      departmentId: 1,
    };

    const doctor = {
      id: 1,
      ...input,
    };

    mockedService.create.mockResolvedValueOnce(doctor as any);

    const request = {
      body: input,
    } as unknown as Request;

    const response = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    createDoctor(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.create).toHaveBeenCalledWith(input);
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith(doctor);
    expect(next).not.toHaveBeenCalled();
  });

  it('updates a doctor', async () => {
    const input = {
      fullName: 'Dr. Updated Ahmed',
    };

    const doctor = {
      id: 1,
      full_name: 'Dr. Updated Ahmed',
      email: 'ahmed@nu.edu.eg',
      department_id: 1,
    };

    mockedService.update.mockResolvedValueOnce(doctor as any);

    const request = {
      params: { id: '1' },
      body: input,
    } as unknown as Request;

    const response = {
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    updateDoctor(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.update).toHaveBeenCalledWith(1, input);
    expect(response.json).toHaveBeenCalledWith(doctor);
    expect(next).not.toHaveBeenCalled();
  });

  it('deletes a doctor and returns status 204', async () => {
    mockedService.remove.mockResolvedValueOnce(undefined);

    const request = {
      params: { id: '1' },
    } as unknown as Request;

    const response = {
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    deleteDoctor(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(mockedService.remove).toHaveBeenCalledWith(1);
    expect(response.status).toHaveBeenCalledWith(204);
    expect(response.send).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it('passes service errors to next', async () => {
    const error = new Error('Doctor not found.');

    mockedService.get.mockRejectedValueOnce(error);

    const request = {
      params: { id: '999' },
    } as unknown as Request;

    const response = {} as Response;
    const next = vi.fn() as NextFunction;

    getDoctor(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(next).toHaveBeenCalledWith(error);
  });

  it('passes validation errors to next', async () => {
    const request = {
      params: { id: 'invalid' },
    } as unknown as Request;

    const response = {} as Response;
    const next = vi.fn() as NextFunction;

    getDoctor(request, response, next);

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 400,
      }),
    );
  });
});