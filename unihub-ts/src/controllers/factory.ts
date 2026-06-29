/**
 * Generic CRUD handler factory.
 * Each function returns an Express handler wired for a specific Mongoose model,
 * so the per-entity controllers stay tiny and consistent. Entity-specific
 * behaviour (search fields, populate, custom update logic) is passed in or
 * implemented in the dedicated controller file.
 */
import { Request, Response, RequestHandler } from 'express';
import { Model } from 'mongoose';
import asyncHandler from '../utils/asyncHandler';
import ApiError from '../utils/ApiError';
import queryResults, { QueryOptions, PopulateArg } from '../utils/queryResults';

// POST /api/<entity>  -> 201 Created
export const createOne = <T>(ModelRef: Model<T>): RequestHandler =>
  asyncHandler(async (req: Request, res: Response) => {
    const doc = await ModelRef.create(req.body);
    res.status(201).json({ success: true, data: doc });
  });

// GET /api/<entity>?page=&limit=&search=&sort=&fields=  -> paginated list
export const getAll = <T>(ModelRef: Model<T>, options: QueryOptions = {}): RequestHandler =>
  asyncHandler(async (req: Request, res: Response) => {
    const { data, pagination } = await queryResults<T>(ModelRef, req.query, options);
    res.status(200).json({ success: true, count: data.length, pagination, data });
  });

// GET /api/<entity>/:id  -> single document (404 if missing)
export const getOne = <T>(ModelRef: Model<T>, populate: PopulateArg[] = []): RequestHandler =>
  asyncHandler(async (req: Request, res: Response) => {
    let query = ModelRef.findById(req.params.id);
    populate.forEach((p) => {
      query = typeof p === 'string' ? query.populate(p) : query.populate(p);
    });
    const doc = await query;
    if (!doc) throw ApiError.notFound(`No ${ModelRef.modelName} found with id '${req.params.id}'`);
    res.status(200).json({ success: true, data: doc });
  });

// PUT /api/<entity>/:id  -> updated document (runs schema validators)
export const updateOne = <T>(ModelRef: Model<T>): RequestHandler =>
  asyncHandler(async (req: Request, res: Response) => {
    const doc = await ModelRef.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doc) throw ApiError.notFound(`No ${ModelRef.modelName} found with id '${req.params.id}'`);
    res.status(200).json({ success: true, data: doc });
  });

// DELETE /api/<entity>/:id  -> confirmation payload
export const deleteOne = <T>(ModelRef: Model<T>): RequestHandler =>
  asyncHandler(async (req: Request, res: Response) => {
    const doc = await ModelRef.findByIdAndDelete(req.params.id);
    if (!doc) throw ApiError.notFound(`No ${ModelRef.modelName} found with id '${req.params.id}'`);
    res.status(200).json({ success: true, data: { id: req.params.id, deleted: true } });
  });
