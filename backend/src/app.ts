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

apiRouter.use('/departments', departmentsRouter);
apiRouter.use('/doctors', doctorsRouter);
apiRouter.use('/courses', coursesRouter, courseStudentsRouter);
apiRouter.use('/teaching-assistants', teachingAssistantsRouter);
apiRouter.use('/students', studentsRouter, studentCoursesRouter);
apiRouter.use('/enrollments', enrollmentsRouter);


export default app;
