import { Schema, model, Document, Types } from 'mongoose';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/; // "HH:MM" 24-hour

export interface ISchedule {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  room?: string;
}

// Course (maps to SQL `course`). References Department, Instructor (optional), Semester.
export interface ICourse extends Document {
  title: string;
  credits: number;
  department: Types.ObjectId;
  instructor?: Types.ObjectId;
  semester: Types.ObjectId;
  schedule: Types.DocumentArray<ISchedule>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Embedded schedule slot.
 * In the relational design this was a separate `schedule` table linked by FK.
 * In MongoDB a class meeting only exists in the context of its course, so it is
 * modelled as an embedded sub-document array on the course (a 1-to-many that is
 * always read together with its parent).
 */
const scheduleSlotSchema = new Schema<ISchedule>(
  {
    dayOfWeek: { type: String, required: true, enum: DAYS },
    startTime: { type: String, required: true, match: [TIME_REGEX, 'startTime must be HH:MM'] },
    endTime: { type: String, required: true, match: [TIME_REGEX, 'endTime must be HH:MM'] },
    room: { type: String, trim: true },
  },
  { _id: true }
);

const courseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: [true, 'Course title is required'], trim: true },
    credits: {
      type: Number,
      required: [true, 'Credits are required'],
      min: [1, 'Credits must be at least 1'],
      max: [12, 'Credits seem too high'],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Course must belong to a department'],
    },
    instructor: { type: Schema.Types.ObjectId, ref: 'Instructor' }, // optional (may be unassigned)
    semester: {
      type: Schema.Types.ObjectId,
      ref: 'Semester',
      required: [true, 'Course must belong to a semester'],
    },
    schedule: [scheduleSlotSchema], // embedded
  },
  { timestamps: true }
);

export default model<ICourse>('Course', courseSchema);
