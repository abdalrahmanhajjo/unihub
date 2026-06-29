import Instructor from '../models/Instructor';
import * as factory from './factory';
import { PopulateArg } from '../utils/queryResults';

const populate: PopulateArg[] = [
  { path: 'department', select: 'departmentName' },
  { path: 'user', select: 'username role' },
];

export const createInstructor = factory.createOne(Instructor);
export const getInstructors = factory.getAll(Instructor, {
  searchFields: ['firstName', 'lastName', 'email'],
  populate,
});
export const getInstructor = factory.getOne(Instructor, populate);
export const updateInstructor = factory.updateOne(Instructor);
export const deleteInstructor = factory.deleteOne(Instructor);
