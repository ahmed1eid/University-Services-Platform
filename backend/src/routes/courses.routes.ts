import { Router } from 'express';
import {
  createCourse,
  deleteCourse,
  getCourse,
  listCourses,
  updateCourse,
} from '../controllers/courses.controller.js';
import { requirePermission } from '../middlewares/requirePermission.js';

const coursesRouter = Router();

coursesRouter.get('/', requirePermission('courses:read'), listCourses);
coursesRouter.get('/:id', requirePermission('courses:read'), getCourse);
coursesRouter.post('/', requirePermission('courses:create'), createCourse);
coursesRouter.patch('/:id', requirePermission('courses:update'), updateCourse);
coursesRouter.delete('/:id', requirePermission('courses:delete'), deleteCourse);

export default coursesRouter;
