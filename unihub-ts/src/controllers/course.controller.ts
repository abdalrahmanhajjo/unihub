import { Request, Response } from 'express';
import Course from '../models/Course';
import * as factory from './factory';
import asyncHandler from '../utils/asyncHandler';
import ApiError from '../utils/ApiError';
import { PopulateArg } from '../utils/queryResults';

const populate: PopulateArg[] = [
  { path: 'department', select: 'departmentName' },
  { path: 'instructor', select: 'firstName lastName email' },
  { path: 'semester', select: 'semesterName startDate endDate' },
];

export const createCourse = factory.createOne(Course);
export const getCourses = factory.getAll(Course, { searchFields: ['title'], populate });
export const getCourse = factory.getOne(Course, populate);
export const updateCourse = factory.updateOne(Course);
export const deleteCourse = factory.deleteOne(Course);

/**
 * POST /api/courses/:id/schedule
 * Pushes a new slot onto the course's embedded `schedule` array, demonstrating
 * how the old relational `schedule` table is handled as embedded sub-documents.
 */
export const addSchedule = asyncHandler(async (req: Request, res: Response) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw ApiError.notFound(`No Course found with id '${req.params.id}'`);

  course.schedule.push(req.body);
  await course.save();

  res.status(201).json({ success: true, data: course });
});
