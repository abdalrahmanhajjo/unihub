import { body, ValidationChain } from 'express-validator';

const STATUSES = ['Active', 'Completed', 'Dropped'];

export const createEnrollmentRules: ValidationChain[] = [
  body('student').notEmpty().withMessage('Student is required').bail()
    .isMongoId().withMessage('student must be a valid ObjectId'),
  body('course').notEmpty().withMessage('Course is required').bail()
    .isMongoId().withMessage('course must be a valid ObjectId'),
  body('enrollmentDate').optional().isISO8601().withMessage('enrollmentDate must be a valid date'),
  body('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  body('grades').optional().isArray().withMessage('grades must be an array'),
  body('grades.*.assessmentType').optional().isString().notEmpty(),
  body('grades.*.score').optional().isFloat({ min: 0, max: 100 }).withMessage('score must be between 0 and 100'),
];

export const updateEnrollmentRules: ValidationChain[] = [
  body('student').optional().isMongoId(),
  body('course').optional().isMongoId(),
  body('enrollmentDate').optional().isISO8601(),
  body('status').optional().isIn(STATUSES).withMessage(`status must be one of: ${STATUSES.join(', ')}`),
  body('grades').optional().isArray(),
];

// For POST /api/enrollments/:id/grades
export const addGradeRules: ValidationChain[] = [
  body('assessmentType').trim().notEmpty().withMessage('assessmentType is required'),
  body('score').optional().isFloat({ min: 0, max: 100 }).withMessage('score must be between 0 and 100'),
  body('letterGrade').optional().isString().isLength({ max: 2 }).withMessage('letterGrade must be at most 2 characters'),
  body('gradedDate').optional().isISO8601().withMessage('gradedDate must be a valid date'),
];
