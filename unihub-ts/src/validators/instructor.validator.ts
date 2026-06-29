import { body, ValidationChain } from 'express-validator';

export const createInstructorRules: ValidationChain[] = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').optional().isEmail().withMessage('Email must be a valid email address'),
  body('phone').optional().isString().trim(),
  body('salary').optional().isFloat({ min: 0 }).withMessage('Salary must be a non-negative number'),
  body('hireDate').optional().isISO8601().withMessage('hireDate must be a valid date'),
  body('department').notEmpty().withMessage('Department is required').bail()
    .isMongoId().withMessage('department must be a valid ObjectId'),
  body('user').optional().isMongoId().withMessage('user must be a valid ObjectId'),
];

export const updateInstructorRules: ValidationChain[] = [
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('email').optional().isEmail().withMessage('Email must be a valid email address'),
  body('phone').optional().isString().trim(),
  body('salary').optional().isFloat({ min: 0 }).withMessage('Salary must be a non-negative number'),
  body('hireDate').optional().isISO8601(),
  body('department').optional().isMongoId(),
  body('user').optional().isMongoId(),
];
