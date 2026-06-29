import { Router } from 'express';
import * as ctrl from '../controllers/faculty.controller';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';
import { objectId } from '../validators/common';
import { createFacultyRules, updateFacultyRules } from '../validators/faculty.validator';

const router = Router();

router
  .route('/')
  .get(ctrl.getFaculties)
  .post(protect, createFacultyRules, validate, ctrl.createFaculty);

router
  .route('/:id')
  .get(objectId(), validate, ctrl.getFaculty)
  .put(protect, objectId(), updateFacultyRules, validate, ctrl.updateFaculty)
  .delete(protect, objectId(), validate, ctrl.deleteFaculty);

export default router;
