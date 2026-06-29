import Student from '../models/Student';
import * as factory from './factory';
import { PopulateArg } from '../utils/queryResults';

const populate: PopulateArg[] = [
  { path: 'department', select: 'departmentName' },
  { path: 'user', select: 'username role' },
];

export const createStudent = factory.createOne(Student);
export const getStudents = factory.getAll(Student, {
  searchFields: ['firstName', 'lastName', 'email'],
  populate,
});
export const getStudent = factory.getOne(Student, populate);
export const updateStudent = factory.updateOne(Student);
export const deleteStudent = factory.deleteOne(Student);
