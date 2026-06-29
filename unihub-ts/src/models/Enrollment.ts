import { Schema, model, Document, Types } from 'mongoose';

export interface IGrade {
  assessmentType: string;
  score?: number;
  letterGrade?: string;
  gradedDate?: Date;
}

export type EnrollmentStatus = 'Active' | 'Completed' | 'Dropped';

// Enrollment (maps to SQL `enrollment`). Join between Student and Course.
export interface IEnrollment extends Document {
  student: Types.ObjectId;
  course: Types.ObjectId;
  enrollmentDate: Date;
  status: EnrollmentStatus;
  grades: Types.DocumentArray<IGrade>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Embedded grade.
 * In the relational design this was a separate `grade` table linked to an
 * enrollment by FK. A grade has no meaning outside its enrollment, so it is
 * embedded as a sub-document array on the enrollment.
 */
const gradeSchema = new Schema<IGrade>(
  {
    assessmentType: { type: String, required: true, trim: true }, // e.g. Midterm, Final
    score: {
      type: Number,
      min: [0, 'Score cannot be below 0'],
      max: [100, 'Score cannot exceed 100'],
    },
    letterGrade: { type: String, trim: true, maxlength: 2 },
    gradedDate: { type: Date },
  },
  { _id: true }
);

const enrollmentSchema = new Schema<IEnrollment>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Enrollment must reference a student'],
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Enrollment must reference a course'],
    },
    enrollmentDate: {
      type: Date,
      required: [true, 'Enrollment date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: ['Active', 'Completed', 'Dropped'],
        message: 'Status must be Active, Completed, or Dropped',
      },
      default: 'Active',
    },
    grades: [gradeSchema], // embedded
  },
  { timestamps: true }
);

// A student cannot enrol in the same course twice (mirrors SQL UNIQUE(studentid, courseid)).
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

export default model<IEnrollment>('Enrollment', enrollmentSchema);
