import { IUser } from '../../models/User';

// Augment Express's Request so `req.user` (set by the `protect` middleware)
// is strongly typed throughout the codebase.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

export {};
