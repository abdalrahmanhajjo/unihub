import { Router } from 'express';
import * as ctrl from '../controllers/department.controller';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';
import { objectId } from '../validators/common';
import { createDepartmentRules, updateDepartmentRules } from '../validators/department.validator';

const router = Router();

router
  .route('/')
  .get(ctrl.getDepartments)
  .post(protect, createDepartmentRules, validate, ctrl.createDepartment);

router
  .route('/:id')
  .get(objectId(), validate, ctrl.getDepartment)
  .put(protect, objectId(), updateDepartmentRules, validate, ctrl.updateDepartment)
  .delete(protect, objectId(), validate, ctrl.deleteDepartment);

export default router;
