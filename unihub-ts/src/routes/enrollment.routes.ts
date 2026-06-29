import { Router } from 'express';
import * as ctrl from '../controllers/enrollment.controller';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';
import { objectId } from '../validators/common';
import { createEnrollmentRules, updateEnrollmentRules, addGradeRules } from '../validators/enrollment.validator';

const router = Router();

router
  .route('/')
  .get(ctrl.getEnrollments)
  .post(protect, createEnrollmentRules, validate, ctrl.createEnrollment);

router
  .route('/:id')
  .get(objectId(), validate, ctrl.getEnrollment)
  .put(protect, objectId(), updateEnrollmentRules, validate, ctrl.updateEnrollment)
  .delete(protect, objectId(), validate, ctrl.deleteEnrollment);

// Manage the embedded grades array
router
  .route('/:id/grades')
  .post(protect, objectId(), addGradeRules, validate, ctrl.addGrade);

export default router;
