import { body, ValidationChain } from 'express-validator';

const YEAR = new Date().getFullYear();

export const createFacultyRules: ValidationChain[] = [
  body('facultyName').trim().notEmpty().withMessage('Faculty name is required').bail()
    .isString().withMessage('Faculty name must be a string'),
  body('building').optional().isString().withMessage('Building must be a string').trim(),
  body('establishedYear').optional().isInt({ min: 1800, max: YEAR })
    .withMessage(`Established year must be an integer between 1800 and ${YEAR}`),
];

export const updateFacultyRules: ValidationChain[] = [
  body('facultyName').optional().trim().notEmpty().withMessage('Faculty name cannot be empty'),
  body('building').optional().isString().trim(),
  body('establishedYear').optional().isInt({ min: 1800, max: YEAR })
    .withMessage(`Established year must be an integer between 1800 and ${YEAR}`),
];
