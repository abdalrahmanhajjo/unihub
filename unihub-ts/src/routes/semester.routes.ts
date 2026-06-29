import { Router } from 'express';
import * as ctrl from '../controllers/semester.controller';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';
import { objectId } from '../validators/common';
import { createSemesterRules, updateSemesterRules } from '../validators/semester.validator';

const router = Router();

router
  .route('/')
  .get(ctrl.getSemesters)
  .post(protect, createSemesterRules, validate, ctrl.createSemester);

router
  .route('/:id')
  .get(objectId(), validate, ctrl.getSemester)
  .put(protect, objectId(), updateSemesterRules, validate, ctrl.updateSemester)
  .delete(protect, objectId(), validate, ctrl.deleteSemester);

export default router;
