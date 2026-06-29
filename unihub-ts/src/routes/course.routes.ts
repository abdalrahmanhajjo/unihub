import { Router } from 'express';
import * as ctrl from '../controllers/course.controller';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';
import { objectId } from '../validators/common';
import { createCourseRules, updateCourseRules, addScheduleRules } from '../validators/course.validator';

const router = Router();

router
  .route('/')
  .get(ctrl.getCourses)
  .post(protect, createCourseRules, validate, ctrl.createCourse);

router
  .route('/:id')
  .get(objectId(), validate, ctrl.getCourse)
  .put(protect, objectId(), updateCourseRules, validate, ctrl.updateCourse)
  .delete(protect, objectId(), validate, ctrl.deleteCourse);

// Manage the embedded schedule array
router
  .route('/:id/schedule')
  .post(protect, objectId(), addScheduleRules, validate, ctrl.addSchedule);

export default router;
