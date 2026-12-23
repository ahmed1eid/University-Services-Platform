import { Router } from 'express';
import {
  createEnrollment,
  deleteEnrollment,
  getCourseStudents,
  getStudentCourses,
} from '../controllers/enrollments.controller.js';
import { requirePermission } from '../middlewares/requirePermission.js';

export const enrollmentsRouter = Router();
export const studentCoursesRouter = Router();
export const courseStudentsRouter = Router();

enrollmentsRouter.post('/', requirePermission('enrollments:create'), createEnrollment);
enrollmentsRouter.delete(
  '/:studentId/:courseId',
  requirePermission('enrollments:delete'),
  deleteEnrollment,
);

studentCoursesRouter.get(
  '/:studentId/courses',
  requirePermission(['students:read', 'enrollments:read']),
  getStudentCourses,
);
courseStudentsRouter.get(
  '/:courseId/students',
  requirePermission(['courses:read', 'enrollments:read']),
  getCourseStudents,
);
