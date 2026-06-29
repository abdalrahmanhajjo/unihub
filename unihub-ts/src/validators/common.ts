import { param, ValidationChain } from 'express-validator';

// Reusable rule: validates that a route param is a well-formed Mongo ObjectId.
export const objectId = (name = 'id'): ValidationChain =>
  param(name).isMongoId().withMessage(`'${name}' must be a valid Mongo ObjectId`);
