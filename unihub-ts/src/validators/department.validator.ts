import { body, ValidationChain } from 'express-validator';

export const createDepartmentRules: ValidationChain[] = [
  body('departmentName').trim().notEmpty().withMessage('Department name is required'),
  body('faculty').notEmpty().withMessage('Faculty is required').bail()
    .isMongoId().withMessage('faculty must be a valid ObjectId'),
  body('phone').optional().isString().trim(),
];

export const updateDepartmentRules: ValidationChain[] = [
  body('departmentName').optional().trim().notEmpty().withMessage('Department name cannot be empty'),
  body('faculty').optional().isMongoId().withMessage('faculty must be a valid ObjectId'),
  body('phone').optional().isString().trim(),
];
