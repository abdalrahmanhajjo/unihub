import { Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import User, { IUser } from '../models/User';
import asyncHandler from '../utils/asyncHandler';
import ApiError from '../utils/ApiError';

// Build a signed JWT carrying the user id and role.
const signToken = (user: IUser): string => {
  const secret = process.env.JWT_SECRET as string;
  const options = { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as SignOptions;
  return jwt.sign({ id: user._id, role: user.role }, secret, options);
};

const publicUser = (user: IUser) => ({
  id: user._id,
  username: user.username,
  role: user.role,
});

/**
 * POST /api/auth/register
 * Creates a User (password is hashed by the model's pre-save hook) and returns a token.
 */
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { username, password, role } = req.body;

  const exists = await User.findOne({ username });
  if (exists) throw ApiError.conflict('Username is already taken');

  const user = await User.create({ username, password, role });
  const token = signToken(user);

  res.status(201).json({ success: true, data: { user: publicUser(user), token } });
});

/**
 * POST /api/auth/login
 * Verifies credentials and returns a token. Password is explicitly selected
 * because the schema hides it by default.
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid username or password');
  }

  const token = signToken(user);
  res.status(200).json({ success: true, data: { user: publicUser(user), token } });
});

/**
 * GET /api/auth/me
 * Returns the currently authenticated user (set by the `protect` middleware).
 */
export const getMe = asyncHandler(async (req: Request, res: Response) => {
  res.status(200).json({ success: true, data: req.user });
});
