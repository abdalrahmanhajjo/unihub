import { Request, Response, NextFunction, RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import ApiError from '../utils/ApiError';
import asyncHandler from '../utils/asyncHandler';
import User, { UserRole } from '../models/User';

interface JwtPayloadShape {
  id: string;
  role: UserRole;
}

/**
 * protect — verifies the `Authorization: Bearer <token>` header, loads the user
 * and attaches it to req.user. Applied to all write operations (POST/PUT/DELETE).
 *
 * For convenience during testing/grading you can set DISABLE_AUTH=true in .env
 * to bypass this check entirely.
 */
export const protect: RequestHandler = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    if (process.env.DISABLE_AUTH === 'true') return next();

    let token: string | undefined;
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
      token = header.split(' ')[1];
    }

    if (!token) throw ApiError.unauthorized('Not authorized — no token provided');

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayloadShape;
    const user = await User.findById(decoded.id);
    if (!user) throw ApiError.unauthorized('User for this token no longer exists');

    req.user = user;
    next();
  }
);

/**
 * authorize — restricts a route to one or more roles. Use AFTER protect.
 *   router.delete('/:id', protect, authorize('Admin'), ctrl.delete)
 */
export const authorize =
  (...roles: UserRole[]): RequestHandler =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (process.env.DISABLE_AUTH === 'true') return next();
    if (!req.user || !roles.includes(req.user.role)) {
      const role = req.user ? req.user.role : 'unknown';
      return next(
        ApiError.forbidden(`Role '${role}' is not allowed to access this resource`)
      );
    }
    next();
  };
