import { asyncHandler } from '../modules/shared/http.js';
import { parsePathId } from '../modules/shared/validation.js';
import * as service from '../services/roles.service.js';

export const listRoles = asyncHandler(async (_request, response) => {
  response.json(await service.list());
});

export const getRole = asyncHandler(async (request, response) => {
  response.json(await service.get(parsePathId(request.params.id, 'id')));
});

export const createRole = asyncHandler(async (request, response) => {
  response.status(201).json(await service.create(request.body as unknown));
});

export const updateRole = asyncHandler(async (request, response) => {
  const role = await service.update(
    parsePathId(request.params.id, 'id'),
    request.body as unknown,
  );
  response.json(role);
});

export const deleteRole = asyncHandler(async (request, response) => {
  await service.remove(parsePathId(request.params.id, 'id'));
  response.status(204).send();
});
