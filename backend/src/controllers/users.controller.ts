import { asyncHandler } from '../modules/shared/http.js';
import { parsePathId } from '../modules/shared/validation.js';
import * as service from '../services/users.service.js';

export const listUsers = asyncHandler(async (_request, response) => {
  response.json(await service.list());
});

export const getUser = asyncHandler(async (request, response) => {
  response.json(await service.get(parsePathId(request.params.id, 'id')));
});

export const createUser = asyncHandler(async (request, response) => {
  response.status(201).json(await service.create(request.body as unknown));
});

export const updateUser = asyncHandler(async (request, response) => {
  const user = await service.update(
    parsePathId(request.params.id, 'id'),
    request.body as unknown,
    request.currentUser?.id,
  );
  response.json(user);
});


export const deleteUser = asyncHandler(async (request, response) => {
  await service.remove(parsePathId(request.params.id, 'id'), request.currentUser?.id);
  response.status(204).send();
});
