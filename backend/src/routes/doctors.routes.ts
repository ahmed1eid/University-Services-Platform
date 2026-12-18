import { Router } from 'express';
import {
  createDoctor,
  deleteDoctor,
  getDoctor,
  listDoctors,
  updateDoctor,
} from '../controllers/doctors.controller.js';
import { requirePermission } from '../middlewares/requirePermission.js';

const doctorsRouter = Router();

doctorsRouter.get('/', requirePermission('doctors:read'), listDoctors);
doctorsRouter.get('/:id', requirePermission('doctors:read'), getDoctor);
doctorsRouter.post('/', requirePermission('doctors:create'), createDoctor);
doctorsRouter.patch('/:id', requirePermission('doctors:update'), updateDoctor);
doctorsRouter.delete('/:id', requirePermission('doctors:delete'), deleteDoctor);

export default doctorsRouter;
