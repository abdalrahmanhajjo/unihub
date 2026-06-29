/**
 * Programmatic OpenAPI 3.0.3 specification.
 * Built in code (rather than via JSDoc comments) so the whole contract lives in
 * one readable place. Served by swagger-ui-express at /api/docs.
 */
const PORT = process.env.PORT || 5000;

// ---- Reusable building blocks -------------------------------------------------

const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Mongo ObjectId of the resource',
  schema: { type: 'string', example: '507f1f77bcf86cd799439011' },
};

const paginationParams = [
  { name: 'page', in: 'query', schema: { type: 'integer', default: 1 }, description: 'Page number' },
  { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 100 }, description: 'Items per page (max 100)' },
  { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Case-insensitive search across the entity text fields' },
  { name: 'sort', in: 'query', schema: { type: 'string', example: '-createdAt,title' }, description: 'Comma-separated sort fields (prefix with - for descending)' },
  { name: 'fields', in: 'query', schema: { type: 'string', example: 'title,credits' }, description: 'Comma-separated fields to return' },
];

interface CrudConfig {
  tag: string;
  base: string;
  schema: string;
}

/**
 * Generates the 5 standard CRUD paths for an entity.
 */
function crud({ tag, base, schema }: CrudConfig): Record<string, any> {
  const ref = { $ref: `#/components/schemas/${schema}` };
  const bodyRef = { $ref: `#/components/schemas/${schema}Input` };

  return {
    [`/${base}`]: {
      get: {
        tags: [tag],
        summary: `List ${base} (paginated)`,
        parameters: paginationParams,
        responses: {
          200: {
            description: 'Paginated list',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    count: { type: 'integer', example: 10 },
                    pagination: { $ref: '#/components/schemas/Pagination' },
                    data: { type: 'array', items: ref },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: [tag],
        summary: `Create a ${tag}`,
        security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: bodyRef } } },
        responses: {
          201: { description: 'Created', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: ref } } } } },
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    [`/${base}/{id}`]: {
      get: {
        tags: [tag],
        summary: `Get a ${tag} by id`,
        parameters: [idParam],
        responses: {
          200: { description: 'Found', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: ref } } } } },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: [tag],
        summary: `Update a ${tag}`,
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        requestBody: { required: true, content: { 'application/json': { schema: bodyRef } } },
        responses: {
          200: { description: 'Updated', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: ref } } } } },
          400: { $ref: '#/components/responses/ValidationError' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: [tag],
        summary: `Delete a ${tag}`,
        security: [{ bearerAuth: [] }],
        parameters: [idParam],
        responses: {
          200: { description: 'Deleted' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
  };
}

// ---- Component schemas --------------------------------------------------------

const schemas: Record<string, any> = {
  Pagination: {
    type: 'object',
    properties: {
      page: { type: 'integer', example: 1 },
      limit: { type: 'integer', example: 10 },
      total: { type: 'integer', example: 42 },
      totalPages: { type: 'integer', example: 5 },
      hasNextPage: { type: 'boolean', example: true },
      hasPrevPage: { type: 'boolean', example: false },
    },
  },
  ErrorResponse: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: false },
      error: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Validation failed' },
          statusCode: { type: 'integer', example: 400 },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'email' },
                message: { type: 'string', example: 'A valid email is required' },
              },
            },
          },
        },
      },
    },
  },

  Faculty: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      facultyName: { type: 'string', example: 'Engineering' },
      building: { type: 'string', example: 'Block A' },
      establishedYear: { type: 'integer', example: 1998 },
    },
  },
  FacultyInput: {
    type: 'object',
    required: ['facultyName'],
    properties: {
      facultyName: { type: 'string', example: 'Engineering' },
      building: { type: 'string', example: 'Block A' },
      establishedYear: { type: 'integer', example: 1998 },
    },
  },

  Department: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      departmentName: { type: 'string', example: 'Computer Science' },
      faculty: { type: 'string', description: 'Faculty ObjectId' },
      phone: { type: 'string', example: '01-111-201' },
    },
  },
  DepartmentInput: {
    type: 'object',
    required: ['departmentName', 'faculty'],
    properties: {
      departmentName: { type: 'string', example: 'Computer Science' },
      faculty: { type: 'string', example: '507f1f77bcf86cd799439011' },
      phone: { type: 'string', example: '01-111-201' },
    },
  },

  Student: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      firstName: { type: 'string', example: 'Ali' },
      lastName: { type: 'string', example: 'Hassan' },
      email: { type: 'string', example: 'ali.hassan@unihub.edu' },
      phone: { type: 'string', example: '03-100-100' },
      dateOfBirth: { type: 'string', format: 'date', example: '2003-04-12' },
      gender: { type: 'string', enum: ['M', 'F'] },
      enrollmentYear: { type: 'integer', example: 2025 },
      department: { type: 'string', description: 'Department ObjectId' },
      user: { type: 'string', description: 'User ObjectId (optional)' },
    },
  },
  StudentInput: {
    type: 'object',
    required: ['firstName', 'lastName', 'department'],
    properties: {
      firstName: { type: 'string', example: 'Ali' },
      lastName: { type: 'string', example: 'Hassan' },
      email: { type: 'string', example: 'ali.hassan@unihub.edu' },
      phone: { type: 'string', example: '03-100-100' },
      dateOfBirth: { type: 'string', format: 'date', example: '2003-04-12' },
      gender: { type: 'string', enum: ['M', 'F'], example: 'M' },
      enrollmentYear: { type: 'integer', example: 2025 },
      department: { type: 'string', example: '507f1f77bcf86cd799439011' },
      user: { type: 'string', example: '507f1f77bcf86cd799439011' },
    },
  },

  Instructor: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      firstName: { type: 'string', example: 'Ahmad' },
      lastName: { type: 'string', example: 'Khalil' },
      email: { type: 'string', example: 'ahmad.khalil@unihub.edu' },
      phone: { type: 'string', example: '03-200-200' },
      salary: { type: 'number', example: 4200 },
      hireDate: { type: 'string', format: 'date', example: '2019-09-01' },
      department: { type: 'string', description: 'Department ObjectId' },
      user: { type: 'string', description: 'User ObjectId (optional)' },
    },
  },
  InstructorInput: {
    type: 'object',
    required: ['firstName', 'lastName', 'department'],
    properties: {
      firstName: { type: 'string', example: 'Ahmad' },
      lastName: { type: 'string', example: 'Khalil' },
      email: { type: 'string', example: 'ahmad.khalil@unihub.edu' },
      phone: { type: 'string', example: '03-200-200' },
      salary: { type: 'number', example: 4200 },
      hireDate: { type: 'string', format: 'date', example: '2019-09-01' },
      department: { type: 'string', example: '507f1f77bcf86cd799439011' },
      user: { type: 'string', example: '507f1f77bcf86cd799439011' },
    },
  },

  Semester: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      semesterName: { type: 'string', example: 'Fall 2025' },
      startDate: { type: 'string', format: 'date', example: '2025-09-15' },
      endDate: { type: 'string', format: 'date', example: '2026-01-15' },
    },
  },
  SemesterInput: {
    type: 'object',
    required: ['semesterName', 'startDate', 'endDate'],
    properties: {
      semesterName: { type: 'string', example: 'Fall 2025' },
      startDate: { type: 'string', format: 'date', example: '2025-09-15' },
      endDate: { type: 'string', format: 'date', example: '2026-01-15' },
    },
  },

  ScheduleSlot: {
    type: 'object',
    properties: {
      dayOfWeek: { type: 'string', example: 'Monday' },
      startTime: { type: 'string', example: '09:00' },
      endTime: { type: 'string', example: '10:30' },
      room: { type: 'string', example: 'A-201' },
    },
  },
  Course: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      title: { type: 'string', example: 'Database Systems' },
      credits: { type: 'integer', example: 3 },
      department: { type: 'string', description: 'Department ObjectId' },
      instructor: { type: 'string', description: 'Instructor ObjectId (optional)' },
      semester: { type: 'string', description: 'Semester ObjectId' },
      schedule: { type: 'array', items: { $ref: '#/components/schemas/ScheduleSlot' } },
    },
  },
  CourseInput: {
    type: 'object',
    required: ['title', 'credits', 'department', 'semester'],
    properties: {
      title: { type: 'string', example: 'Database Systems' },
      credits: { type: 'integer', example: 3 },
      department: { type: 'string', example: '507f1f77bcf86cd799439011' },
      instructor: { type: 'string', example: '507f1f77bcf86cd799439011' },
      semester: { type: 'string', example: '507f1f77bcf86cd799439011' },
      schedule: { type: 'array', items: { $ref: '#/components/schemas/ScheduleSlot' } },
    },
  },

  Grade: {
    type: 'object',
    properties: {
      assessmentType: { type: 'string', example: 'Midterm' },
      score: { type: 'number', example: 88.5 },
      letterGrade: { type: 'string', example: 'B+' },
      gradedDate: { type: 'string', format: 'date', example: '2025-11-10' },
    },
  },
  Enrollment: {
    type: 'object',
    properties: {
      _id: { type: 'string' },
      student: { type: 'string', description: 'Student ObjectId' },
      course: { type: 'string', description: 'Course ObjectId' },
      enrollmentDate: { type: 'string', format: 'date', example: '2025-09-16' },
      status: { type: 'string', enum: ['Active', 'Completed', 'Dropped'] },
      grades: { type: 'array', items: { $ref: '#/components/schemas/Grade' } },
    },
  },
  EnrollmentInput: {
    type: 'object',
    required: ['student', 'course', 'enrollmentDate'],
    properties: {
      student: { type: 'string', example: '507f1f77bcf86cd799439011' },
      course: { type: 'string', example: '507f1f77bcf86cd799439011' },
      enrollmentDate: { type: 'string', format: 'date', example: '2025-09-16' },
      status: { type: 'string', enum: ['Active', 'Completed', 'Dropped'], example: 'Active' },
      grades: { type: 'array', items: { $ref: '#/components/schemas/Grade' } },
    },
  },
};

// ---- Auth + embedded-array paths (written manually) ---------------------------

const authPaths: Record<string, any> = {
  '/auth/register': {
    post: {
      tags: ['Auth'],
      summary: 'Register a new user and receive a JWT',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['username', 'password'],
              properties: {
                username: { type: 'string', example: 'new_user' },
                password: { type: 'string', example: 'password123' },
                role: { type: 'string', enum: ['Student', 'Instructor', 'Admin'], example: 'Student' },
              },
            },
          },
        },
      },
      responses: { 201: { description: 'Registered' }, 400: { $ref: '#/components/responses/ValidationError' }, 409: { description: 'Username taken' } },
    },
  },
  '/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Log in and receive a JWT',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['username', 'password'],
              properties: {
                username: { type: 'string', example: 'admin_sara' },
                password: { type: 'string', example: 'password123' },
              },
            },
          },
        },
      },
      responses: { 200: { description: 'Logged in' }, 401: { $ref: '#/components/responses/Unauthorized' } },
    },
  },
  '/auth/me': {
    get: {
      tags: ['Auth'],
      summary: 'Get the currently authenticated user',
      security: [{ bearerAuth: [] }],
      responses: { 200: { description: 'Current user' }, 401: { $ref: '#/components/responses/Unauthorized' } },
    },
  },
};

const embeddedPaths: Record<string, any> = {
  '/courses/{id}/schedule': {
    post: {
      tags: ['Courses'],
      summary: 'Add a schedule slot to a course (embedded)',
      security: [{ bearerAuth: [] }],
      parameters: [idParam],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ScheduleSlot' } } } },
      responses: { 201: { description: 'Slot added' }, 404: { $ref: '#/components/responses/NotFound' } },
    },
  },
  '/enrollments/{id}/grades': {
    post: {
      tags: ['Enrollments'],
      summary: 'Add a grade to an enrollment (embedded)',
      security: [{ bearerAuth: [] }],
      parameters: [idParam],
      requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/Grade' } } } },
      responses: { 201: { description: 'Grade added' }, 404: { $ref: '#/components/responses/NotFound' } },
    },
  },
};

// ---- Assemble the full document ----------------------------------------------

const swaggerSpec: Record<string, any> = {
  openapi: '3.0.3',
  info: {
    title: 'UniHub API',
    version: '1.0.0',
    description:
      'University Management System REST API — MongoDB + Express.js + Mongoose (TypeScript). ' +
      'GET endpoints are public; POST/PUT/DELETE require a Bearer JWT (obtain one via /auth/login). ' +
      'Tip: set DISABLE_AUTH=true in .env to test write endpoints without a token.',
  },
  servers: [{ url: `http://localhost:${PORT}/api`, description: 'Local server' }],
  tags: [
    { name: 'Auth' },
    { name: 'Faculties' },
    { name: 'Departments' },
    { name: 'Students' },
    { name: 'Instructors' },
    { name: 'Semesters' },
    { name: 'Courses' },
    { name: 'Enrollments' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas,
    responses: {
      ValidationError: {
        description: 'Validation failed',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      Unauthorized: {
        description: 'Missing or invalid token',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
      NotFound: {
        description: 'Resource not found',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } },
      },
    },
  },
  paths: {
    ...authPaths,
    ...crud({ tag: 'Faculties', base: 'faculties', schema: 'Faculty' }),
    ...crud({ tag: 'Departments', base: 'departments', schema: 'Department' }),
    ...crud({ tag: 'Students', base: 'students', schema: 'Student' }),
    ...crud({ tag: 'Instructors', base: 'instructors', schema: 'Instructor' }),
    ...crud({ tag: 'Semesters', base: 'semesters', schema: 'Semester' }),
    ...crud({ tag: 'Courses', base: 'courses', schema: 'Course' }),
    ...crud({ tag: 'Enrollments', base: 'enrollments', schema: 'Enrollment' }),
    ...embeddedPaths,
  },
};

export default swaggerSpec;
