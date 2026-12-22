import { Router } from 'express';
import {
  createRole,
  deleteRole,
  getRole,
  listRoles,
  updateRole,
} from '../controllers/roles.controller.js';
import { requirePermission } from '../middlewares/requirePermission.js';

const rolesRouter = Router();

rolesRouter.get('/', requirePermission('roles:read'), listRoles);
rolesRouter.get('/:id', requirePermission('roles:read'), getRole);
rolesRouter.post('/', requirePermission('roles:create'), createRole);
rolesRouter.patch('/:id', requirePermission('roles:update'), updateRole);
rolesRouter.delete('/:id', requirePermission('roles:delete'), deleteRole);

export default rolesRouter;
