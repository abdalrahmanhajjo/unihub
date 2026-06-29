import { body, ValidationChain } from 'express-validator';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const createCourseRules: ValidationChain[] = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('credits').notEmpty().withMessage('Credits are required').bail()
    .isInt({ min: 1, max: 12 }).withMessage('Credits must be an integer between 1 and 12'),
  body('department').notEmpty().withMessage('Department is required').bail()
    .isMongoId().withMessage('department must be a valid ObjectId'),
  body('instructor').optional({ nullable: true }).isMongoId().withMessage('instructor must be a valid ObjectId'),
  body('semester').notEmpty().withMessage('Semester is required').bail()
    .isMongoId().withMessage('semester must be a valid ObjectId'),
  body('schedule').optional().isArray().withMessage('schedule must be an array'),
  body('schedule.*.dayOfWeek').optional().isIn(DAYS).withMessage(`dayOfWeek must be one of: ${DAYS.join(', ')}`),
  body('schedule.*.startTime').optional().matches(TIME_REGEX).withMessage('startTime must be HH:MM'),
  body('schedule.*.endTime').optional().matches(TIME_REGEX).withMessage('endTime must be HH:MM'),
];

export const updateCourseRules: ValidationChain[] = [
  body('title').optional().trim().notEmpty(),
  body('credits').optional().isInt({ min: 1, max: 12 }).withMessage('Credits must be an integer between 1 and 12'),
  body('department').optional().isMongoId(),
  body('instructor').optional({ nullable: true }).isMongoId(),
  body('semester').optional().isMongoId(),
  body('schedule').optional().isArray(),
];

// For POST /api/courses/:id/schedule
export const addScheduleRules: ValidationChain[] = [
  body('dayOfWeek').notEmpty().withMessage('dayOfWeek is required').bail()
    .isIn(DAYS).withMessage(`dayOfWeek must be one of: ${DAYS.join(', ')}`),
  body('startTime').notEmpty().withMessage('startTime is required').bail()
    .matches(TIME_REGEX).withMessage('startTime must be HH:MM'),
  body('endTime').notEmpty().withMessage('endTime is required').bail()
    .matches(TIME_REGEX).withMessage('endTime must be HH:MM'),
  body('room').optional().isString().trim(),
];
