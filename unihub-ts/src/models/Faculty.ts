import { Schema, model, Document } from 'mongoose';

// Faculty (maps to SQL `faculty`). Top-level academic unit.
export interface IFaculty extends Document {
  facultyName: string;
  building?: string;
  establishedYear?: number;
  createdAt: Date;
  updatedAt: Date;
}

const facultySchema = new Schema<IFaculty>(
  {
    facultyName: {
      type: String,
      required: [true, 'Faculty name is required'],
      unique: true,
      trim: true,
    },
    building: { type: String, trim: true },
    establishedYear: {
      type: Number,
      min: [1800, 'Established year seems too early'],
      max: [new Date().getFullYear(), 'Established year cannot be in the future'],
    },
  },
  { timestamps: true }
);

export default model<IFaculty>('Faculty', facultySchema);
