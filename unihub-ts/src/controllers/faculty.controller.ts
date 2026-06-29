import Faculty from '../models/Faculty';
import * as factory from './factory';

export const createFaculty = factory.createOne(Faculty);
export const getFaculties = factory.getAll(Faculty, { searchFields: ['facultyName', 'building'] });
export const getFaculty = factory.getOne(Faculty);
export const updateFaculty = factory.updateOne(Faculty);
export const deleteFaculty = factory.deleteOne(Faculty);
