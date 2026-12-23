import { Router } from 'express';
import {
  createUser,
  deleteUser,
  getUser,
  listUsers,
  updateUser,
} from '../controllers/users.controller.js';
import { requirePermission } from '../middlewares/requirePermission.js';

const usersRouter = Router();


usersRouter.get('/', requirePermission('users:read'), listUsers);
usersRouter.get('/:id', requirePermission('users:read'), getUser);
usersRouter.post('/', requirePermission('users:create'), createUser);
usersRouter.patch('/:id', requirePermission('users:update'), updateUser);
usersRouter.delete('/:id', requirePermission('users:delete'), deleteUser);

export default usersRouter;
