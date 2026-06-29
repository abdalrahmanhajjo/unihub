import { Router } from 'express';
import * as ctrl from '../controllers/instructor.controller';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';
import { objectId } from '../validators/common';
import { createInstructorRules, updateInstructorRules } from '../validators/instructor.validator';

const router = Router();

router
  .route('/')
  .get(ctrl.getInstructors)
  .post(protect, createInstructorRules, validate, ctrl.createInstructor);

router
  .route('/:id')
  .get(objectId(), validate, ctrl.getInstructor)
  .put(protect, objectId(), updateInstructorRules, validate, ctrl.updateInstructor)
  .delete(protect, objectId(), validate, ctrl.deleteInstructor);

export default router;
