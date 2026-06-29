import { Router } from 'express';
import * as ctrl from '../controllers/student.controller';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';
import { objectId } from '../validators/common';
import { createStudentRules, updateStudentRules } from '../validators/student.validator';

const router = Router();

router
  .route('/')
  .get(ctrl.getStudents)
  .post(protect, createStudentRules, validate, ctrl.createStudent);

router
  .route('/:id')
  .get(objectId(), validate, ctrl.getStudent)
  .put(protect, objectId(), updateStudentRules, validate, ctrl.updateStudent)
  .delete(protect, objectId(), validate, ctrl.deleteStudent);

export default router;
