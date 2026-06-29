import { Schema, model, Document, Types } from 'mongoose';

// Department (maps to SQL `department`). Belongs to a Faculty (FK -> ObjectId ref).
export interface IDepartment extends Document {
  departmentName: string;
  faculty: Types.ObjectId;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

const departmentSchema = new Schema<IDepartment>(
  {
    departmentName: {
      type: String,
      required: [true, 'Department name is required'],
      trim: true,
    },
    faculty: {
      type: Schema.Types.ObjectId,
      ref: 'Faculty',
      required: [true, 'Department must belong to a faculty'],
    },
    phone: { type: String, trim: true },
  },
  { timestamps: true }
);

// A department name must be unique within a given faculty.
departmentSchema.index({ departmentName: 1, faculty: 1 }, { unique: true });

export default model<IDepartment>('Department', departmentSchema);
