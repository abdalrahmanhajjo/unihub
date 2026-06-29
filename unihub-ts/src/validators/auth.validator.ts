import { body, ValidationChain } from 'express-validator';

export const registerRules: ValidationChain[] = [
  body('username').trim().notEmpty().withMessage('Username is required').bail()
    .isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('password').notEmpty().withMessage('Password is required').bail()
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['Student', 'Instructor', 'Admin'])
    .withMessage('Role must be Student, Instructor, or Admin'),
];

export const loginRules: ValidationChain[] = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
];
