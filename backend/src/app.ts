import express from 'express';
import { Router } from 'express';
import coursesRouter from './routes/courses.routes.js';
import departmentsRouter from './routes/departments.routes.js';
import doctorsRouter from './routes/doctors.routes.js';
import {
  courseStudentsRouter,
  enrollmentsRouter,
  studentCoursesRouter,
} from './routes/enrollments.routes.js';
import studentsRouter from './routes/students.routes.js';
import teachingAssistantsRouter from './routes/teaching-assistants.routes.js';
import { toHttpError } from './modules/shared/errors.js';
import { requireAuth } from './middlewares/requireAuth.js';

const app = express();
const apiRouter = Router();

app.use((request, response, next) => {
  response.header('Access-Control-Allow-Origin', '*');
  response.header('Access-Control-Allow-Headers', 'Content-Type');
  response.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  if (request.method === 'OPTIONS') {
    response.sendStatus(204);
    return;
  }
  next();
});

app.use(express.json());
app.use('/api', apiRouter);

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  const httpError = toHttpError(error);
  response.status(httpError.status).json({ error: httpError.message });
});

apiRouter.use('/departments',requireAuth, departmentsRouter);
apiRouter.use('/doctors', requireAuth, doctorsRouter);
apiRouter.use('/courses', requireAuth, coursesRouter, courseStudentsRouter);
apiRouter.use('/teaching-assistants', requireAuth, teachingAssistantsRouter);
apiRouter.use('/students', requireAuth, studentsRouter, studentCoursesRouter);
apiRouter.use('/enrollments', requireAuth, enrollmentsRouter);

export default app;
