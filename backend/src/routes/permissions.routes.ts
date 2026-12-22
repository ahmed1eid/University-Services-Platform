import { Router } from 'express';
import {
  createPermission,
  deletePermission,
  getPermission,
  listPermissions,
  updatePermission,
} from '../controllers/permissions.controller.js';
import { requirePermission } from '../middlewares/requirePermission.js';

const permissionsRouter = Router();

permissionsRouter.get('/', requirePermission('permissions:read'), listPermissions);
permissionsRouter.get('/:id', requirePermission('permissions:read'), getPermission);
permissionsRouter.post('/', requirePermission('permissions:create'), createPermission);
permissionsRouter.patch('/:id', requirePermission('permissions:update'), updatePermission);
permissionsRouter.delete('/:id', requirePermission('permissions:delete'), deletePermission);

export default permissionsRouter;
