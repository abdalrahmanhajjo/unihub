# UniHub API — University Management System (TypeScript)

A NoSQL REST API for a university management system, built with **Node.js, Express.js, MongoDB and Mongoose**, and written entirely in **TypeScript (strict mode)**. It is a re-implementation of a previously relational (PostgreSQL) UniHub schema, converted into a document model with both **referenced** and **embedded** relationships.

The API exposes full CRUD for 8 collections, with input validation, centralized error handling, pagination, filtering/search/sort, JWT authentication, and interactive Swagger documentation. Every Mongoose model is backed by a typed interface, and the Express request pipeline is fully typed (including a typed `req.user`).

---

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [TypeScript notes](#typescript-notes)
- [Data model & SQL → MongoDB mapping](#data-model--sql--mongodb-mapping)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [npm scripts](#npm-scripts)
- [Environment variables](#environment-variables)
- [Seeding sample data](#seeding-sample-data)
- [Authentication](#authentication)
- [API endpoints](#api-endpoints)
- [Query parameters (pagination, filtering, search, sort)](#query-parameters)
- [Response & error format](#response--error-format)
- [Testing with Postman](#testing-with-postman)
- [API docs (Swagger)](#api-docs-swagger)

---

## Features

- **Written in strict TypeScript** — every model has a typed interface (`IUser`, `IFaculty`, `ICourse`, …), and the Express layer is fully typed end-to-end.
- **8 collections** with proper relationships (exceeds the 5-collection requirement).
- **Full CRUD** for every entity: create, list (paginated), get by id, update, delete.
- **Two relationship styles:** ObjectId **references** (e.g. Course → Department/Instructor/Semester) and **embedded sub-documents** (schedule inside Course, grades inside Enrollment, typed as `Types.DocumentArray<...>`).
- **Input validation** at two layers — `express-validator` on the request and Mongoose validators on the schema (required fields, data types, email/number/enum/date format rules).
- **Centralized error handling** — a custom `ApiError` class plus a global error middleware that normalizes Mongoose `CastError`, duplicate-key (`11000`), `ValidationError` and JWT errors into one consistent JSON shape with correct HTTP status codes.
- **Pagination** on all list endpoints via `?page=` and `?limit=` (limit capped at 100), with full pagination metadata.
- **Filtering, search and sorting** via query parameters.
- **JWT authentication** — register/login/me, with `protect` and `authorize(...roles)` middleware. GET routes are public; POST/PUT/DELETE require a Bearer token.
- **Swagger / OpenAPI 3.0.3** docs served at `/api/docs`.
- **Security & DX:** Helmet, CORS, rate limiting, and request logging (morgan).
- **Seeder** that loads the original UniHub sample dataset.

---

## Tech stack

| Area            | Technology                              |
| --------------- | --------------------------------------- |
| Language        | TypeScript (strict)                     |
| Runtime         | Node.js                                 |
| Web framework   | Express.js                              |
| Database        | MongoDB                                 |
| ODM             | Mongoose                                |
| Validation      | express-validator + Mongoose schema     |
| Auth            | jsonwebtoken (JWT) + bcryptjs           |
| Docs            | swagger-ui-express (OpenAPI 3.0.3)      |
| Security        | helmet, cors, express-rate-limit        |
| Logging         | morgan                                  |
| Build           | tsc (TypeScript compiler)               |
| Dev runtime     | ts-node / ts-node-dev (hot reload)      |
| API testing     | Postman                                 |

---

## TypeScript notes

- **Source** lives in `src/**/*.ts` and compiles to **CommonJS** in `dist/` (run `npm run build`).
- **Strict mode** is on (`strict: true` in `tsconfig.json`).
- **Models are typed** — each schema is paired with an interface that extends `Document` (e.g. `IUser`, `IStudent`, `ICourse`). References are typed as `Types.ObjectId`; embedded arrays as `Types.DocumentArray<ISchedule>` / `Types.DocumentArray<IGrade>`.
- **`req.user` is typed** — `src/types/express/index.d.ts` augments Express's `Request` so the user attached by the `protect` middleware is strongly typed everywhere.
- **Type-check without building:** `npm run typecheck` (runs `tsc --noEmit`).
- **Nothing about the API surface changed** versus the JavaScript version — same endpoints, same SQL→MongoDB mapping, same request/response and error shapes, same Postman collection and Swagger spec.

---

## Data model & SQL → MongoDB mapping

The original 11 relational tables map to **8 collections + 2 embedded arrays**:

| Relational table | MongoDB representation                | Relationship                                   |
| ---------------- | ------------------------------------- | ---------------------------------------------- |
| `faculty`        | **Faculty** collection                | —                                              |
| `department`     | **Department** collection             | `faculty` → ref Faculty                        |
| `users`          | **User** collection                   | central auth entity                            |
| `admin`          | folded into **User** (`role: Admin`)  | —                                              |
| `student`        | **Student** collection                | `department` → ref Department, `user` → ref User |
| `instructor`     | **Instructor** collection             | `department` → ref Department, `user` → ref User |
| `semester`       | **Semester** collection               | —                                              |
| `course`         | **Course** collection                 | refs Department, Instructor (optional), Semester |
| `schedule`       | **embedded** array inside Course      | embedded sub-documents                         |
| `enrollment`     | **Enrollment** collection             | refs Student, Course                           |
| `grade`          | **embedded** array inside Enrollment  | embedded sub-documents                         |

**Why embed schedule and grades?** They are owned by, and only ever read together with, their parent (a schedule slot has no meaning without its course; a grade has no meaning without its enrollment). Embedding keeps reads in a single document. Everything else is referenced to avoid duplication and keep entities independently queryable.

Constraints preserved from the relational design include unique `username`/`facultyName`, a compound unique index on `(departmentName, faculty)`, a compound unique index on `(student, course)` for enrollments, the `role`/`gender`/`status` enumerations, `salary >= 0`, `score` between 0 and 100, and `endDate > startDate` on semesters.

---

## Project structure

```
unihub-api/
├── package.json
├── tsconfig.json             # TypeScript compiler configuration (strict)
├── .env.example              # Copy to .env and fill in
├── postman/
│   └── UniHub.postman_collection.json
├── dist/                     # Compiled JS output (created by `npm run build`)
└── src/
    ├── server.ts             # Entry point: connects to DB, starts HTTP server
    ├── app.ts                # Express app: middleware, routes, error handling
    ├── config/
    │   ├── db.ts             # Mongoose connection
    │   └── swagger.ts        # OpenAPI 3.0.3 spec
    ├── controllers/          # Request handlers (one per entity + auth + factory)
    ├── middleware/
    │   ├── auth.ts           # protect + authorize (JWT)
    │   ├── validate.ts       # runs express-validator results
    │   ├── notFound.ts       # 404 handler
    │   └── errorHandler.ts   # global error handler
    ├── models/               # Mongoose schemas + interfaces (8 models)
    ├── routes/               # Express routers (+ index.ts aggregator)
    ├── utils/
    │   ├── ApiError.ts       # custom error class
    │   ├── asyncHandler.ts   # async/await error wrapper
    │   ├── ApiFeatures.ts    # filter/search/sort/paginate query builder
    │   └── queryResults.ts   # runs a paginated query + metadata
    ├── validators/           # express-validator rule sets (one per entity)
    ├── types/
    │   └── express/
    │       └── index.d.ts    # Express Request augmentation (typed req.user)
    └── seed/
        └── seed.ts           # Sample-data seeder
```

---

## Getting started

### Prerequisites

- **Node.js** v18+ (developed on v22)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017`, or a MongoDB Atlas connection string

> TypeScript and all type definitions are installed locally as devDependencies — no global install needed.

### Install

```bash
# install dependencies (includes typescript, ts-node, @types/*)
npm install

# create your environment file
cp .env.example .env
# then open .env and set JWT_SECRET (and MONGO_URI if not using the local default)
```

### Run (development — hot reload, no build step)

```bash
npm run dev
```

This runs the TypeScript directly via `ts-node-dev`, restarting on file changes.

### Run (production — compile, then start)

```bash
npm run build   # type-checks and compiles src/ → dist/
npm start       # runs node dist/server.js
```

On start you should see:

```
MongoDB connected: 127.0.0.1/unihub
UniHub API running in development mode on port 5000
Docs:   http://localhost:5000/api/docs
Health: http://localhost:5000/api/health
```

---

## npm scripts

| Script                 | What it does                                                        |
| ---------------------- | ------------------------------------------------------------------- |
| `npm run dev`          | Run in watch mode via `ts-node-dev` (no build step)                 |
| `npm run build`        | Type-check and compile `src/` → `dist/` with `tsc`                  |
| `npm start`            | Run the compiled server (`node dist/server.js`) — build first       |
| `npm run typecheck`    | Type-check only, no output (`tsc --noEmit`)                         |
| `npm run seed`         | Wipe collections and insert the sample dataset                      |
| `npm run seed:destroy` | Wipe collections only (no insert)                                   |

---

## Environment variables

| Variable         | Description                                              | Default                                |
| ---------------- | ------------------------------------------------------- | -------------------------------------- |
| `NODE_ENV`       | `development` / `production` / `test`                   | `development`                          |
| `PORT`           | HTTP port                                               | `5000`                                 |
| `MONGO_URI`      | MongoDB connection string                               | `mongodb://127.0.0.1:27017/unihub`     |
| `JWT_SECRET`     | Secret used to sign JWTs (**set this**)                 | —                                      |
| `JWT_EXPIRES_IN` | Token lifetime                                           | `7d`                                   |
| `DISABLE_AUTH`   | If `true`, bypasses auth on write routes (dev/testing)  | `false`                                |

---

## Seeding sample data

The seeder loads the original UniHub dataset (faculties, departments, users, students, instructors, semesters, courses with embedded schedules, and enrollments with embedded grades). It runs the TypeScript directly via `ts-node`.

```bash
# wipe collections and insert the sample data
npm run seed

# wipe collections only (no insert)
npm run seed:destroy
```

All seeded users share the password **`password123`**. Example logins: `admin_sara` (Admin), `dr.ahmad` (Instructor), `a.hassan` (Student).

---

## Authentication

- **GET** endpoints are **public**.
- **POST / PUT / DELETE** endpoints require an `Authorization: Bearer <token>` header.

Get a token by registering or logging in:

```bash
# Login (after seeding)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin_sara","password":"password123"}'
```

The response contains `data.token`. Send it on write requests:

```bash
curl -X POST http://localhost:5000/api/faculties \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"facultyName":"Arts","building":"Block D","establishedYear":2010}'
```

> **Tip:** During grading/testing you can set `DISABLE_AUTH=true` in `.env` to call write endpoints without a token.

---

## API endpoints

Base URL: `http://localhost:5000/api`

### Auth

| Method | Endpoint         | Auth | Description                       |
| ------ | ---------------- | ---- | --------------------------------- |
| POST   | `/auth/register` | —    | Register a user, returns a JWT    |
| POST   | `/auth/login`    | —    | Log in, returns a JWT             |
| GET    | `/auth/me`       | ✅   | Current authenticated user        |

### Entities (same pattern for each)

For **`faculties`, `departments`, `students`, `instructors`, `semesters`, `courses`, `enrollments`**:

| Method | Endpoint          | Auth | Description              |
| ------ | ----------------- | ---- | ------------------------ |
| POST   | `/<entity>`       | ✅   | Create                   |
| GET    | `/<entity>`       | —    | List (paginated)         |
| GET    | `/<entity>/:id`   | —    | Get one by id            |
| PUT    | `/<entity>/:id`   | ✅   | Update                   |
| DELETE | `/<entity>/:id`   | ✅   | Delete                   |

### Embedded sub-resources

| Method | Endpoint                          | Auth | Description                        |
| ------ | --------------------------------- | ---- | ---------------------------------- |
| POST   | `/courses/:id/schedule`           | ✅   | Add a schedule slot to a course    |
| POST   | `/enrollments/:id/grades`         | ✅   | Add a grade to an enrollment       |

### System

| Method | Endpoint        | Description                  |
| ------ | --------------- | ---------------------------- |
| GET    | `/health`       | Health check                 |
| GET    | `/docs`         | Swagger UI                   |
| GET    | `/docs.json`    | Raw OpenAPI spec             |

---

## Query parameters

All `GET /<entity>` list endpoints support:

| Parameter | Example                         | Description                                                        |
| --------- | ------------------------------- | ----------------------------------------------------------------- |
| `page`    | `?page=2`                       | Page number (default 1)                                           |
| `limit`   | `?limit=20`                     | Items per page (default 10, max 100)                              |
| `search`  | `?search=ali`                   | Case-insensitive search across the entity's text fields           |
| `sort`    | `?sort=-createdAt,title`        | Comma-separated sort fields; prefix `-` for descending            |
| `fields`  | `?fields=title,credits`         | Return only selected fields                                       |
| filtering | `?status=Active`                | Exact-match filter on any field                                   |
| operators | `?credits[gte]=3&salary[lt]=4000` | Range operators: `gt`, `gte`, `lt`, `lte`                       |
| `in` list | `?status[in]=Active,Completed`  | Match any value in a comma-separated list                         |

Example:

```
GET /api/courses?page=1&limit=10&search=data&sort=-credits&fields=title,credits
```

---

## Response & error format

**List response**

```json
{
  "success": true,
  "count": 10,
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "data": [ /* documents */ ]
}
```

**Single-item response**

```json
{ "success": true, "data": { /* document */ } }
```

**Error response** (consistent for every error)

```json
{
  "success": false,
  "error": {
    "message": "Validation failed",
    "statusCode": 400,
    "details": [
      { "field": "email", "message": "A valid email is required", "value": "not-an-email" }
    ]
  }
}
```

HTTP status codes used: `200` OK, `201` Created, `400` Bad Request (validation / invalid id), `401` Unauthorized, `403` Forbidden, `404` Not Found, `409` Conflict (duplicate key), `429` Too Many Requests, `500` Internal Server Error.

---

## Testing with Postman

1. Import **`postman/UniHub.postman_collection.json`** into Postman.
2. The collection ships with a `baseUrl` variable (`http://localhost:5000`) and an empty `token` variable.
3. Run **Auth → Login** first — a test script automatically saves the returned JWT into `token`, which every write request reuses. (Or set `DISABLE_AUTH=true`.)
4. In each entity folder, run **Create** first: it saves the new document's id into a folder variable (e.g. `facultyId`) that the Get-by-id / Update / Delete requests use.

The collection includes sample requests for every CRUD operation, plus search/filter examples, the embedded-array endpoints, and the health check.

---

## API docs (Swagger)

With the server running, open:

```
http://localhost:5000/api/docs
```

You get an interactive OpenAPI 3.0.3 UI for every endpoint. Click **Authorize** and paste your JWT to try the protected write operations directly from the browser.

---

## License

MIT
# unihub
