import { Request, Response, NextFunction } from 'express';
import ApiError from '../utils/ApiError';

// Reached only when no route matched the incoming request.
const notFound = (req: Request, _res: Response, next: NextFunction): void => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

export default notFound;
