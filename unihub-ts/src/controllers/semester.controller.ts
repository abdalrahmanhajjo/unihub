import { Request, Response } from 'express';
import Semester from '../models/Semester';
import * as factory from './factory';
import asyncHandler from '../utils/asyncHandler';
import ApiError from '../utils/ApiError';

export const createSemester = factory.createOne(Semester);
export const getSemesters = factory.getAll(Semester, { searchFields: ['semesterName'] });
export const getSemester = factory.getOne(Semester);
export const deleteSemester = factory.deleteOne(Semester);

/**
 * Custom update: we load the document and use Object.assign + save() instead of
 * findByIdAndUpdate so the schema's pre('validate') hook (endDate > startDate)
 * actually runs — that hook is skipped by findByIdAndUpdate.
 */
export const updateSemester = asyncHandler(async (req: Request, res: Response) => {
  const semester = await Semester.findById(req.params.id);
  if (!semester) throw ApiError.notFound(`No Semester found with id '${req.params.id}'`);

  Object.assign(semester, req.body);
  await semester.save();

  res.status(200).json({ success: true, data: semester });
});
