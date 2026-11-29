
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import * as service from '../../../src/services/teaching-assistants.service';
import {
  listTeachingAssistants,
  getTeachingAssistant,
  createTeachingAssistant,
  updateTeachingAssistant,
  deleteTeachingAssistant,
} from '../../../src/controllers/teaching-assistants.controller';

vi.mock('../../../src/services/teaching-assistants.service', () => ({
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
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

describe('teaching-assistants.controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('lists teaching assistants', async () => {
    const assistants = [{ id: 1, full_name: 'Test Assistant' }];
    mockedService.list.mockResolvedValue(assistants as any);

    const { request, response, next } = createMocks({
      courseId: '2',
    });

    await listTeachingAssistants(request, response, next);
    await waitForController();

    expect(mockedService.list).toHaveBeenCalledWith({
      courseId: 2,
    });
    expect(response.json).toHaveBeenCalledWith(assistants);
    expect(next).not.toHaveBeenCalled();
  });

  it('gets a teaching assistant by id', async () => {
    const assistant = { id: 1, full_name: 'Test Assistant' };
    mockedService.get.mockResolvedValue(assistant as any);

    const { request, response, next } = createMocks({}, { id: '1' });

    await getTeachingAssistant(request, response, next);
    await waitForController();

    expect(mockedService.get).toHaveBeenCalledWith(1);
    expect(response.json).toHaveBeenCalledWith(assistant);
    expect(next).not.toHaveBeenCalled();
  });

  it('creates a teaching assistant with status 201', async () => {
    const assistant = { id: 1, full_name: 'Test Assistant' };
    const body = { full_name: 'Test Assistant' };
    mockedService.create.mockResolvedValue(assistant as any);

    const { request, response, next } = createMocks({}, {}, body);

    await createTeachingAssistant(request, response, next);
    await waitForController();

    expect(mockedService.create).toHaveBeenCalledWith(body);
    expect(response.status).toHaveBeenCalledWith(201);
    expect(response.json).toHaveBeenCalledWith(assistant);
    expect(next).not.toHaveBeenCalled();
  });

  it('updates a teaching assistant', async () => {
    const assistant = { id: 1, full_name: 'Updated Assistant' };
    const body = { full_name: 'Updated Assistant' };
    mockedService.update.mockResolvedValue(assistant as any);

    const { request, response, next } = createMocks({}, { id: '1' }, body);

    await updateTeachingAssistant(request, response, next);
    await waitForController();

    expect(mockedService.update).toHaveBeenCalledWith(1, body);
    expect(response.json).toHaveBeenCalledWith(assistant);
    expect(next).not.toHaveBeenCalled();
  });

  it('deletes a teaching assistant with status 204', async () => {
    mockedService.remove.mockResolvedValue(undefined);

    const { request, response, next } = createMocks({}, { id: '1' });

    await deleteTeachingAssistant(request, response, next);
    await waitForController();

    expect(mockedService.remove).toHaveBeenCalledWith(1);
    expect(response.status).toHaveBeenCalledWith(204);
    expect(response.send).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });
});
