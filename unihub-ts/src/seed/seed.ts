/**
 * Database seeder.
 *
 *   npm run seed            -> wipe collections, then insert the sample dataset
 *   npm run seed:destroy    -> wipe collections only (no insert) and exit
 *
 * The data mirrors the original UniHub relational sample data. Relational
 * foreign keys are resolved into Mongo ObjectIds via lookup maps. All seeded
 * users share the password "password123".
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db';

import Faculty from '../models/Faculty';
import Department from '../models/Department';
import User from '../models/User';
import Student from '../models/Student';
import Instructor from '../models/Instructor';
import Semester from '../models/Semester';
import Course from '../models/Course';
import Enrollment from '../models/Enrollment';

const DESTROY = process.argv.includes('--destroy');
const SEED_PASSWORD = 'password123';

// Build a { keyValue -> _id } lookup map from a list of documents.
const toMap = (docs: any[], key: string): Record<string, any> =>
  Object.fromEntries(docs.map((d) => [d[key], d._id]));

async function clearAll(): Promise<void> {
  await Promise.all([
    Faculty.deleteMany(),
    Department.deleteMany(),
    User.deleteMany(),
    Student.deleteMany(),
    Instructor.deleteMany(),
    Semester.deleteMany(),
    Course.deleteMany(),
    Enrollment.deleteMany(),
  ]);
  console.log('🗑  Cleared all collections.');
}

async function seed(): Promise<void> {
  // 1) Faculties
  const faculties = await Faculty.insertMany([
    { facultyName: 'Engineering', building: 'Block A', establishedYear: 1998 },
    { facultyName: 'Business', building: 'Block B', establishedYear: 2003 },
    { facultyName: 'Science', building: 'Block C', establishedYear: 1995 },
  ]);
  const facultyByName = toMap(faculties, 'facultyName');

  // 2) Departments
  const departments = await Department.insertMany([
    { departmentName: 'Computer Science', faculty: facultyByName.Engineering, phone: '01-111-201' },
    { departmentName: 'Electrical Eng.', faculty: facultyByName.Engineering, phone: '01-111-202' },
    { departmentName: 'Business Admin.', faculty: facultyByName.Business, phone: '01-111-301' },
    { departmentName: 'Mathematics', faculty: facultyByName.Science, phone: '01-111-401' },
  ]);
  const deptByName = toMap(departments, 'departmentName');

  // 3) Users — created via .create() so the pre-save hashing hook runs.
  const users = await User.create([
    { username: 'admin_sara', password: SEED_PASSWORD, role: 'Admin' },
    { username: 'a.hassan', password: SEED_PASSWORD, role: 'Student' },
    { username: 'l.kassem', password: SEED_PASSWORD, role: 'Student' },
    { username: 'm.fares', password: SEED_PASSWORD, role: 'Student' },
    { username: 'dr.ahmad', password: SEED_PASSWORD, role: 'Instructor' },
    { username: 'dr.nour', password: SEED_PASSWORD, role: 'Instructor' },
    { username: 'o.nasser', password: SEED_PASSWORD, role: 'Student' },
  ]);
  const userByName = toMap(users, 'username');

  // 4) Students
  const students = await Student.insertMany([
    { firstName: 'Ali', lastName: 'Hassan', email: 'ali.hassan@unihub.edu', phone: '03-100-100', dateOfBirth: new Date('2003-04-12'), gender: 'M', enrollmentYear: 2025, department: deptByName['Computer Science'], user: userByName['a.hassan'] },
    { firstName: 'Lara', lastName: 'Kassem', email: 'lara.kassem@unihub.edu', phone: '03-100-101', dateOfBirth: new Date('2002-11-02'), gender: 'F', enrollmentYear: 2025, department: deptByName['Computer Science'], user: userByName['l.kassem'] },
    { firstName: 'Maya', lastName: 'Fares', email: 'maya.fares@unihub.edu', phone: '03-100-102', dateOfBirth: new Date('2003-07-21'), gender: 'F', enrollmentYear: 2025, department: deptByName.Mathematics, user: userByName['m.fares'] },
    { firstName: 'Omar', lastName: 'Nasser', email: 'omar.nasser@unihub.edu', phone: '03-100-103', dateOfBirth: new Date('2004-02-15'), gender: 'M', enrollmentYear: 2026, department: deptByName['Electrical Eng.'], user: userByName['o.nasser'] },
  ]);
  const studentByEmail = toMap(students, 'email');

  // 5) Instructors
  const instructors = await Instructor.insertMany([
    { firstName: 'Ahmad', lastName: 'Khalil', email: 'ahmad.khalil@unihub.edu', phone: '03-200-200', salary: 4200.0, hireDate: new Date('2019-09-01'), department: deptByName['Computer Science'], user: userByName['dr.ahmad'] },
    { firstName: 'Nour', lastName: 'Saleh', email: 'nour.saleh@unihub.edu', phone: '03-200-201', salary: 3900.0, hireDate: new Date('2021-02-01'), department: deptByName.Mathematics, user: userByName['dr.nour'] },
  ]);
  const instrByEmail = toMap(instructors, 'email');

  // 6) Semesters
  const semesters = await Semester.insertMany([
    { semesterName: 'Fall 2025', startDate: new Date('2025-09-15'), endDate: new Date('2026-01-15') },
    { semesterName: 'Spring 2026', startDate: new Date('2026-02-01'), endDate: new Date('2026-06-15') },
  ]);
  const semByName = toMap(semesters, 'semesterName');

  // 7) Courses (schedule embedded; TIME values use HH:MM to match the schema)
  const courses = await Course.insertMany([
    {
      title: 'Database Systems', credits: 3,
      department: deptByName['Computer Science'], instructor: instrByEmail['ahmad.khalil@unihub.edu'], semester: semByName['Fall 2025'],
      schedule: [
        { dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:30', room: 'A-201' },
        { dayOfWeek: 'Wednesday', startTime: '09:00', endTime: '10:30', room: 'A-201' },
      ],
    },
    {
      title: 'Data Structures', credits: 3,
      department: deptByName['Computer Science'], instructor: instrByEmail['ahmad.khalil@unihub.edu'], semester: semByName['Fall 2025'],
      schedule: [{ dayOfWeek: 'Tuesday', startTime: '11:00', endTime: '12:30', room: 'A-105' }],
    },
    {
      title: 'Calculus I', credits: 4,
      department: deptByName.Mathematics, instructor: instrByEmail['nour.saleh@unihub.edu'], semester: semByName['Fall 2025'],
      schedule: [{ dayOfWeek: 'Thursday', startTime: '08:00', endTime: '09:30', room: 'C-310' }],
    },
    {
      // Web Development is intentionally left without an assigned instructor.
      title: 'Web Development', credits: 3,
      department: deptByName['Computer Science'], semester: semByName['Spring 2026'],
      schedule: [],
    },
  ]);
  const courseByTitle = toMap(courses, 'title');

  // 8) Enrollments (grades embedded)
  await Enrollment.insertMany([
    {
      student: studentByEmail['ali.hassan@unihub.edu'], course: courseByTitle['Database Systems'],
      enrollmentDate: new Date('2025-09-16'), status: 'Active',
      grades: [
        { assessmentType: 'Midterm', score: 88.5, letterGrade: 'B+', gradedDate: new Date('2025-11-10') },
        { assessmentType: 'Final', score: 91.0, letterGrade: 'A-', gradedDate: new Date('2026-01-05') },
      ],
    },
    {
      student: studentByEmail['ali.hassan@unihub.edu'], course: courseByTitle['Data Structures'],
      enrollmentDate: new Date('2025-09-16'), status: 'Active', grades: [],
    },
    {
      student: studentByEmail['lara.kassem@unihub.edu'], course: courseByTitle['Database Systems'],
      enrollmentDate: new Date('2025-09-17'), status: 'Active',
      grades: [{ assessmentType: 'Midterm', score: 76.0, letterGrade: 'C+', gradedDate: new Date('2025-11-10') }],
    },
    {
      student: studentByEmail['maya.fares@unihub.edu'], course: courseByTitle['Calculus I'],
      enrollmentDate: new Date('2025-09-17'), status: 'Completed',
      grades: [{ assessmentType: 'Final', score: 95.0, letterGrade: 'A', gradedDate: new Date('2026-01-08') }],
    },
    {
      student: studentByEmail['lara.kassem@unihub.edu'], course: courseByTitle['Calculus I'],
      enrollmentDate: new Date('2025-09-18'), status: 'Dropped', grades: [],
    },
  ]);

  console.log('✅ Seed complete:');
  console.log(`   ${faculties.length} faculties, ${departments.length} departments, ${users.length} users,`);
  console.log(`   ${students.length} students, ${instructors.length} instructors, ${semesters.length} semesters,`);
  console.log(`   ${courses.length} courses, 5 enrollments.`);
  console.log(`   All users share the password: ${SEED_PASSWORD}`);
}

(async (): Promise<void> => {
  try {
    await connectDB();
    await clearAll();

    if (DESTROY) {
      console.log('Done (destroy mode — no data inserted).');
    } else {
      await seed();
    }
  } catch (err) {
    console.error('Seeder error:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
})();
