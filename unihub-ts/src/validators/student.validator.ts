import { body, ValidationChain } from 'express-validator';

const YEAR = new Date().getFullYear();

export const createStudentRules: ValidationChain[] = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').optional().isEmail().withMessage('Email must be a valid email address'),
  body('phone').optional().isString().trim(),
  body('dateOfBirth').optional().isISO8601().withMessage('dateOfBirth must be a valid date (YYYY-MM-DD)'),
  body('gender').optional().isIn(['M', 'F']).withMessage("Gender must be 'M' or 'F'"),
  body('enrollmentYear').optional().isInt({ min: 1950, max: YEAR + 1 })
    .withMessage(`enrollmentYear must be between 1950 and ${YEAR + 1}`),
  body('department').notEmpty().withMessage('Department is required').bail()
    .isMongoId().withMessage('department must be a valid ObjectId'),
  body('user').optional().isMongoId().withMessage('user must be a valid ObjectId'),
];

export const updateStudentRules: ValidationChain[] = [
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('email').optional().isEmail().withMessage('Email must be a valid email address'),
  body('phone').optional().isString().trim(),
  body('dateOfBirth').optional().isISO8601(),
  body('gender').optional().isIn(['M', 'F']).withMessage("Gender must be 'M' or 'F'"),
  body('enrollmentYear').optional().isInt({ min: 1950, max: YEAR + 1 }),
  body('department').optional().isMongoId(),
  body('user').optional().isMongoId(),
];
