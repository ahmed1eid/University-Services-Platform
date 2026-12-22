import { Router } from 'express';
import {
  createTeachingAssistant,
  deleteTeachingAssistant,
  getTeachingAssistant,
  listTeachingAssistants,
  updateTeachingAssistant,
} from '../controllers/teaching-assistants.controller.js';
import { requirePermission } from '../middlewares/requirePermission.js';

const teachingAssistantsRouter = Router();

teachingAssistantsRouter.get(
  '/',
  requirePermission('teaching-assistants:read'),
  listTeachingAssistants,
);
teachingAssistantsRouter.get(
  '/:id',
  requirePermission('teaching-assistants:read'),
  getTeachingAssistant,
);
teachingAssistantsRouter.post(
  '/',
  requirePermission('teaching-assistants:create'),
  createTeachingAssistant,
);
teachingAssistantsRouter.patch(
  '/:id',
  requirePermission('teaching-assistants:update'),
  updateTeachingAssistant,
);
teachingAssistantsRouter.delete(
  '/:id',
  requirePermission('teaching-assistants:delete'),
  deleteTeachingAssistant,
);

export default teachingAssistantsRouter;
