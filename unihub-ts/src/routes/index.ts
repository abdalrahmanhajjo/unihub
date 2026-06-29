import { Router, Request, Response } from 'express';
import authRoutes from './auth.routes';
import facultyRoutes from './faculty.routes';
import departmentRoutes from './department.routes';
import studentRoutes from './student.routes';
import instructorRoutes from './instructor.routes';
import semesterRoutes from './semester.routes';
import courseRoutes from './course.routes';
import enrollmentRoutes from './enrollment.routes';

const router = Router();

// Health check
router.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Mount feature routers
router.use('/auth', authRoutes);
router.use('/faculties', facultyRoutes);
router.use('/departments', departmentRoutes);
router.use('/students', studentRoutes);
router.use('/instructors', instructorRoutes);
router.use('/semesters', semesterRoutes);
router.use('/courses', courseRoutes);
router.use('/enrollments', enrollmentRoutes);

export default router;
