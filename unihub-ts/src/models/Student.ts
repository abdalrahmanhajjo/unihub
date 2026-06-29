import { Schema, model, Document, Types } from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Student (maps to SQL `student`). References a Department and (optionally) a User.
export interface IStudent extends Document {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: 'M' | 'F';
  enrollmentYear?: number;
  department: Types.ObjectId;
  user?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    firstName: { type: String, required: [true, 'First name is required'], trim: true },
    lastName: { type: String, required: [true, 'Last name is required'], trim: true },
    email: {
      type: String,
      unique: true,
      sparse: true, // allows multiple docs without an email while keeping uniqueness
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    phone: { type: String, trim: true },
    dateOfBirth: { type: Date },
    gender: {
      type: String,
      enum: { values: ['M', 'F'], message: 'Gender must be M or F' },
    },
    enrollmentYear: {
      type: Number,
      min: [1950, 'Enrollment year seems invalid'],
      max: [new Date().getFullYear() + 1, 'Enrollment year cannot be far in the future'],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Student must belong to a department'],
    },
    user: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Convenience read-only virtual.
studentSchema.virtual('fullName').get(function (this: IStudent) {
  return `${this.firstName} ${this.lastName}`;
});

export default model<IStudent>('Student', studentSchema);
