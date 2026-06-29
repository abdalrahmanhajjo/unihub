import { Request, Response } from 'express';
import Enrollment from '../models/Enrollment';
import * as factory from './factory';
import asyncHandler from '../utils/asyncHandler';
import ApiError from '../utils/ApiError';
import { PopulateArg } from '../utils/queryResults';

const populate: PopulateArg[] = [
  { path: 'student', select: 'firstName lastName email' },
  { path: 'course', select: 'title credits' },
];

export const createEnrollment = factory.createOne(Enrollment);
export const getEnrollments = factory.getAll(Enrollment, { populate });
export const getEnrollment = factory.getOne(Enrollment, populate);
export const updateEnrollment = factory.updateOne(Enrollment);
export const deleteEnrollment = factory.deleteOne(Enrollment);

/**
 * POST /api/enrollments/:id/grades
 * Pushes a new grade onto the enrollment's embedded `grades` array (the old
 * relational `grade` table modelled as embedded sub-documents).
 */
export const addGrade = asyncHandler(async (req: Request, res: Response) => {
  const enrollment = await Enrollment.findById(req.params.id);
  if (!enrollment) throw ApiError.notFound(`No Enrollment found with id '${req.params.id}'`);

  enrollment.grades.push(req.body);
  await enrollment.save();

  res.status(201).json({ success: true, data: enrollment });
});
