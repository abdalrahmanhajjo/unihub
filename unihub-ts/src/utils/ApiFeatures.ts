import { Query } from 'mongoose';

/**
 * ApiFeatures
 * Turns the raw req.query into a configured Mongoose query.
 *
 * Supports:
 *   - filtering            ?status=Active&credits=3
 *   - range operators      ?credits[gte]=3&salary[lt]=4000   -> $gte / $lt ...
 *   - $in lists            ?status[in]=Active,Completed
 *   - text search          ?search=ali           (regex OR across given fields)
 *   - sorting              ?sort=-createdAt,title
 *   - field selection      ?fields=title,credits
 *   - pagination           ?page=2&limit=10
 */
class ApiFeatures {
  public query: Query<any, any>;
  public queryString: Record<string, any>;
  public pagination?: { page: number; limit: number };

  constructor(query: Query<any, any>, queryString: Record<string, any>) {
    this.query = query; // a Mongoose Query (e.g. Model.find())
    this.queryString = queryString; // req.query
  }

  filter(): this {
    const queryObj: Record<string, any> = { ...this.queryString };
    ['page', 'limit', 'sort', 'fields', 'search'].forEach((f) => delete queryObj[f]);

    // gt|gte|lt|lte|in  ->  $gt|$gte|$lt|$lte|$in
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, (m) => `$${m}`);
    const parsed: Record<string, any> = JSON.parse(queryStr);

    // Allow comma-separated values for $in (e.g. status[in]=Active,Completed)
    Object.keys(parsed).forEach((key) => {
      if (parsed[key] && parsed[key].$in && typeof parsed[key].$in === 'string') {
        parsed[key].$in = parsed[key].$in.split(',');
      }
    });

    this.query = this.query.find(parsed);
    return this;
  }

  search(fields: string[] = []): this {
    if (this.queryString.search && fields.length) {
      const regex = new RegExp(this.queryString.search, 'i'); // case-insensitive
      this.query = this.query.find({ $or: fields.map((f) => ({ [f]: regex })) });
    }
    return this;
  }

  sort(): this {
    if (this.queryString.sort) {
      this.query = this.query.sort(this.queryString.sort.split(',').join(' '));
    } else {
      this.query = this.query.sort('-createdAt'); // newest first by default
    }
    return this;
  }

  limitFields(): this {
    if (this.queryString.fields) {
      this.query = this.query.select(this.queryString.fields.split(',').join(' '));
    } else {
      this.query = this.query.select('-__v');
    }
    return this;
  }

  paginate(): this {
    const page = Math.max(parseInt(this.queryString.page, 10) || 1, 1);
    // Cap the page size to protect the server from huge responses.
    const limit = Math.min(Math.max(parseInt(this.queryString.limit, 10) || 10, 1), 100);
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    this.pagination = { page, limit };
    return this;
  }
}

export default ApiFeatures;
