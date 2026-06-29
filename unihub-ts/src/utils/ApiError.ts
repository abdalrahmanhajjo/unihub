/**
 * Custom error class.
 * Lets any layer of the app throw an error carrying an HTTP status code and
 * (optionally) a list of field-level validation details. The global error
 * handler reads these and shapes the JSON response.
 */

export interface ErrorDetail {
  field: string;
  message: string;
  value?: unknown;
}

class ApiError extends Error {
  public statusCode: number;
  public details: ErrorDetail[] | null;
  public isOperational: boolean;

  constructor(statusCode: number, message: string, details: ErrorDetail[] | null = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true; // expected/handled error (vs. an unexpected bug)
    Error.captureStackTrace(this, this.constructor);
  }

  // Convenience factory methods for common cases.
  static badRequest(msg = 'Bad Request', details: ErrorDetail[] | null = null): ApiError {
    return new ApiError(400, msg, details);
  }
  static unauthorized(msg = 'Unauthorized'): ApiError {
    return new ApiError(401, msg);
  }
  static forbidden(msg = 'Forbidden'): ApiError {
    return new ApiError(403, msg);
  }
  static notFound(msg = 'Resource not found'): ApiError {
    return new ApiError(404, msg);
  }
  static conflict(msg = 'Conflict'): ApiError {
    return new ApiError(409, msg);
  }
}

export default ApiError;
