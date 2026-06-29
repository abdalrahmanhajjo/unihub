import Department from '../models/Department';
import * as factory from './factory';
import { PopulateArg } from '../utils/queryResults';

const populate: PopulateArg[] = [{ path: 'faculty', select: 'facultyName building' }];

export const createDepartment = factory.createOne(Department);
export const getDepartments = factory.getAll(Department, {
  searchFields: ['departmentName', 'phone'],
  populate,
});
export const getDepartment = factory.getOne(Department, populate);
export const updateDepartment = factory.updateOne(Department);
export const deleteDepartment = factory.deleteOne(Department);
