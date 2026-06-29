import { Model, PopulateOptions } from 'mongoose';
import ApiFeatures from './ApiFeatures';

export type PopulateArg = string | PopulateOptions;

export interface QueryOptions {
  searchFields?: string[];
  populate?: PopulateArg[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface QueryResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

/**
 * Runs a filtered / searched / sorted / paginated query against a model and
 * returns both the documents and full pagination metadata (including the total
 * count of documents that match the filter, ignoring pagination).
 */
async function queryResults<T>(
  model: Model<T>,
  reqQuery: Record<string, any>,
  options: QueryOptions = {}
): Promise<QueryResult<T>> {
  const { searchFields = [], populate = [] } = options;

  // 1) Count documents matching the same filter + search (no pagination applied).
  const countFeatures = new ApiFeatures(model.find(), reqQuery).filter().search(searchFields);
  const total = await model.countDocuments(countFeatures.query.getFilter());

  // 2) Build the real data query with sorting, field selection and pagination.
  const features = new ApiFeatures(model.find(), reqQuery)
    .filter()
    .search(searchFields)
    .sort()
    .limitFields()
    .paginate();

  populate.forEach((p) => {
    features.query =
      typeof p === 'string' ? features.query.populate(p) : features.query.populate(p);
  });

  const data = (await features.query) as T[];
  const { page, limit } = features.pagination!;

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
}

export default queryResults;
