import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import ApiError, { ErrorDetail } from '../utils/ApiError';

/**
 * Runs immediately after a set of express-validator chains. If any rule failed,
 * it collects the errors into a clean array and forwards a 400 ApiError to the
 * global error handler. Otherwise it passes control to the controller.
 */
const validate = (req: Request, _res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    next();
    return;
  }

  const details: ErrorDetail[] = errors.array().map((e: any) => ({
    field: e.path,
    message: e.msg,
    value: e.value,
  }));

  next(ApiError.badRequest('Validation failed', details));
};

export default validate;
