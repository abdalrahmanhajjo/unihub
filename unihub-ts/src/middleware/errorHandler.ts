import { Request, Response, NextFunction } from 'express';
import ApiError, { ErrorDetail } from '../utils/ApiError';

/**
 * Global error handler — the single place where every error ends up.
 * Express identifies it as an error handler because it takes four arguments.
 *
 * It normalises common Mongoose / JWT errors into clean ApiError responses so
 * the client always receives a consistent JSON shape:
 *   { success: false, error: { message, statusCode, details? } }
 */
const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let error: ApiError = err;

  // Invalid Mongo ObjectId in a query (e.g. GET /students/not-an-id)
  if (err.name === 'CastError') {
    error = ApiError.badRequest(`Invalid value for '${err.path}': ${err.value}`);
  }

  // Duplicate key (unique index violation)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    const value = field ? err.keyValue[field] : '';
    error = ApiError.conflict(`Duplicate value for '${field}': '${value}' already exists`);
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const details: ErrorDetail[] = Object.values(err.errors).map((e: any) => ({
      field: e.path,
      message: e.message,
    }));
    error = ApiError.badRequest('Validation failed', details);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') error = ApiError.unauthorized('Invalid token');
  if (err.name === 'TokenExpiredError') error = ApiError.unauthorized('Token expired');

  // Anything that isn't already an ApiError is treated as an unexpected 500.
  if (!(error instanceof ApiError)) {
    console.error('Unexpected error:', err);
    error = new ApiError(err.statusCode || 500, err.message || 'Internal Server Error');
  }

  res.status(error.statusCode).json({
    success: false,
    error: {
      message: error.message,
      statusCode: error.statusCode,
      ...(error.details ? { details: error.details } : {}),
      // Only expose stack traces while developing.
      ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
    },
  });
};

export default errorHandler;
