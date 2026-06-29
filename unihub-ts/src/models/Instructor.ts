import { Schema, model, Document, Types } from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Instructor (maps to SQL `instructor`). References a Department and (optionally) a User.
export interface IInstructor extends Document {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  salary?: number;
  hireDate?: Date;
  department: Types.ObjectId;
  user?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const instructorSchema = new Schema<IInstructor>(
  {
    firstName: { type: String, required: [true, 'First name is required'], trim: true },
    lastName: { type: String, required: [true, 'Last name is required'], trim: true },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    phone: { type: String, trim: true },
    salary: { type: Number, min: [0, 'Salary cannot be negative'] },
    hireDate: { type: Date },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Instructor must belong to a department'],
    },
    user: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

instructorSchema.virtual('fullName').get(function (this: IInstructor) {
  return `${this.firstName} ${this.lastName}`;
});

export default model<IInstructor>('Instructor', instructorSchema);
