import { Router } from 'express';
import {
  createStudent,
  deleteStudent,
  getStudent,
  listStudents,
  updateStudent,
} from '../controllers/students.controller.js';
import { requirePermission } from '../middlewares/requirePermission.js';

const studentsRouter = Router();

studentsRouter.get('/', requirePermission('students:read'), listStudents);
studentsRouter.get('/:id', requirePermission('students:read'), getStudent);
studentsRouter.post('/', requirePermission('students:create'), createStudent);
studentsRouter.patch('/:id', requirePermission('students:update'), updateStudent);
studentsRouter.delete('/:id', requirePermission('students:delete'), deleteStudent);

export default studentsRouter;
