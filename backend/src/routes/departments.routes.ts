import { Router } from 'express';
import {
  createDepartment,
  deleteDepartment,
  getDepartment,
  listDepartments,
  updateDepartment,
} from '../controllers/departments.controller.js';
import { requirePermission } from '../middlewares/requirePermission.js';

const departmentsRouter = Router();

departmentsRouter.get('/', requirePermission('departments:read'), listDepartments);
departmentsRouter.get('/:id', requirePermission('departments:read'), getDepartment);
departmentsRouter.post('/', requirePermission('departments:create'), createDepartment);
departmentsRouter.patch('/:id', requirePermission('departments:update'), updateDepartment);
departmentsRouter.delete('/:id', requirePermission('departments:delete'), deleteDepartment);

export default departmentsRouter;
