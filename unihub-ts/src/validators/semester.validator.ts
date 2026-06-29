import { body, CustomValidator, ValidationChain } from 'express-validator';

// Custom rule: endDate must be strictly after startDate (when both are present).
const endAfterStart: CustomValidator = (value, { req }) => {
  if (req.body.startDate && new Date(value) <= new Date(req.body.startDate)) {
    throw new Error('endDate must be after startDate');
  }
  return true;
};

export const createSemesterRules: ValidationChain[] = [
  body('semesterName').trim().notEmpty().withMessage('Semester name is required'),
  body('startDate').notEmpty().withMessage('Start date is required').bail()
    .isISO8601().withMessage('startDate must be a valid date'),
  body('endDate').notEmpty().withMessage('End date is required').bail()
    .isISO8601().withMessage('endDate must be a valid date')
    .custom(endAfterStart),
];

export const updateSemesterRules: ValidationChain[] = [
  body('semesterName').optional().trim().notEmpty(),
  body('startDate').optional().isISO8601().withMessage('startDate must be a valid date'),
  body('endDate').optional().isISO8601().withMessage('endDate must be a valid date').custom(endAfterStart),
];
