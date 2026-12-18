import express from 'express';
import { Router } from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pool from './config/db.js';
import { SESSION_COOKIE_NAME } from './constants/auth.js';
import authRouter from './routes/auth.routes.js';
import coursesRouter from './routes/courses.routes.js';
import departmentsRouter from './routes/departments.routes.js';
import doctorsRouter from './routes/doctors.routes.js';
import {
  courseStudentsRouter,
  enrollmentsRouter,
  studentCoursesRouter,
} from './routes/enrollments.routes.js';
import permissionsRouter from './routes/permissions.routes.js';
import rolesRouter from './routes/roles.routes.js';
import studentsRouter from './routes/students.routes.js';
import teachingAssistantsRouter from './routes/teaching-assistants.routes.js';
import usersRouter from './routes/users.routes.js';
import { toHttpError } from './modules/shared/errors.js';
import { requireAuth } from './middlewares/requireAuth.js';

const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  throw new Error('SESSION_SECRET environment variable is required.');
}

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const PgStore = connectPgSimple(session);

const app = express();
const apiRouter = Router();

app.use((request, response, next) => {
  const origin = request.headers.origin;
  response.header('Vary', 'Origin');

  if (origin && allowedOrigins.includes(origin)) {
    response.header('Access-Control-Allow-Origin', origin);
    response.header('Access-Control-Allow-Credentials', 'true');
  }

  response.header('Access-Control-Allow-Headers', 'Content-Type');
  response.header('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');

  if (request.method === 'OPTIONS') {
    response.sendStatus(204);
    return;
  }

  next();
});

app.use(express.json());

app.use(
  session({
    store: new PgStore({
      pool,
      tableName: 'session',
      createTableIfMissing: true,
    }),
    name: SESSION_COOKIE_NAME,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 1000 * 60 * 60 * 8,
    },
  }),
);

app.use('/api', apiRouter);

app.use(
  (
    error: unknown,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction,
  ) => {
    const httpError = toHttpError(error);
    if (httpError.status >= 500) {
      console.error(error);
    }
    response.status(httpError.status).json({ error: httpError.message });
  },
);

apiRouter.use('/auth', authRouter);

apiRouter.use('/departments', requireAuth, departmentsRouter);
apiRouter.use('/doctors', requireAuth, doctorsRouter);
apiRouter.use('/courses', requireAuth, coursesRouter, courseStudentsRouter);
apiRouter.use('/teaching-assistants', requireAuth, teachingAssistantsRouter);
apiRouter.use('/students', requireAuth, studentsRouter, studentCoursesRouter);
apiRouter.use('/enrollments', requireAuth, enrollmentsRouter);

apiRouter.use('/users', requireAuth, usersRouter);
apiRouter.use('/roles', requireAuth, rolesRouter);
apiRouter.use('/permissions', requireAuth, permissionsRouter);

export default app;
