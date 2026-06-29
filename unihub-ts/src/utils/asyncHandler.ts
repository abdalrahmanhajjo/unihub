import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Wraps an async route handler so we never have to write try/catch in every
 * controller. Any rejected promise is forwarded to Express's error pipeline
 * via next(err), where the global error handler takes over.
 */
type AsyncRouteHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

const asyncHandler =
  (fn: AsyncRouteHandler): RequestHandler =>
  (req, res, next): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

export default asyncHandler;
