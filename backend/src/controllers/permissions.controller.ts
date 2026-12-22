import { asyncHandler } from '../modules/shared/http.js';
import { parsePathId, queryString } from '../modules/shared/validation.js';
import * as service from '../services/permissions.service.js';

export const listPermissions = asyncHandler(async (request, response) => {
  const search = queryString(request.query.search, 'search');
  const permissions = await service.list();
  const filtered = search
    ? permissions.filter((permission) =>
        `${permission.code} ${permission.description}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      )
    : permissions;
  response.json(filtered);
});

export const getPermission = asyncHandler(async (request, response) => {
  response.json(await service.get(parsePathId(request.params.id, 'id')));
});

export const createPermission = asyncHandler(async (request, response) => {
  response.status(201).json(await service.create(request.body as unknown));
});

export const updatePermission = asyncHandler(async (request, response) => {
  const permission = await service.update(
    parsePathId(request.params.id, 'id'),
    request.body as unknown,
  );
  response.json(permission);
});

export const deletePermission = asyncHandler(async (request, response) => {
  await service.remove(parsePathId(request.params.id, 'id'));
  response.status(204).send();
});
