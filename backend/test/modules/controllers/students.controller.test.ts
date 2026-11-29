
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import * as service from '../../../src/services/students.service';
import {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../../../src/controllers/students.controller';

vi.mock('../../../src/services/students.service', () => ({
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  parseSearch: vi.fn(),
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

describe('students.controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists students', async () => {
    const students = [{ id: 1, full_name: 'Test Student' }];
    mockedService.parseSearch.mockReturnValue('test');
    mockedService.list.mockResolvedValue(students as any);

    const { request, response, next } = createMocks({
      departmentId: '2',
      level: '3',
      search: 'test',
    });

    await listStudents(request, response, next);
    await waitForController();

    expect(mockedService.list).toHaveBeenCalledWith({
      departmentId: 2,
      level: 3,
      search: 'test',
    });
    expect(response.json).toHaveBeenCalledWith(students);
    expect(next).not.toHaveBeenCalled();
  });

  it('gets a student by id', async () => {
    const student = { id: 1, full_name: 'Test Student' };
    mockedService.get.mockResolvedValue(student as any);

    const { request, response, next } = createMocks({}, { id: '1' });

    await getStudent(request, response, next);
    await waitForController();

    expect(mockedService.get).toHaveBeenCalledWith(1);
    expect(response.json).toHaveBeenCalledWith(student);
    expect(next).not.toHaveBeenCalled();
  });

  it('creates a student with status 201', async () => {
    const student = { id: 1, full_name: 'Test Student' };
    const body = { full_name: 'Test Student' };
    mockedService.create.mockResolvedValue(student as any);

    const { request, response, next } = createMocks({}, {}, body);

    await createStudent(request, response, next);
    await waitForController();

    expect(mockedService.create).toHaveBeenCalledWith(body);
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith(student);
    expect(next).not.toHaveBeenCalled();
  });

  it('updates a student', async () => {
    const student = { id: 1, level: 3 };
    const body = { level: 3 };
    mockedService.update.mockResolvedValue(student as any);

    const { request, response, next } = createMocks({}, { id: '1' }, body);

    await updateStudent(request, response, next);
    await waitForController();

    expect(mockedService.update).toHaveBeenCalledWith(1, body);
    expect(response.json).toHaveBeenCalledWith(student);
    expect(next).not.toHaveBeenCalled();
  });

  it('deletes a student with status 204', async () => {
    mockedService.remove.mockResolvedValue(undefined);

    const { request, response, next } = createMocks({}, { id: '1' });

    await deleteStudent(request, response, next);
    await waitForController();

    expect(mockedService.remove).toHaveBeenCalledWith(1);
    expect(response.status).toHaveBeenCalledWith(204);
    expect(response.send).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });
});

