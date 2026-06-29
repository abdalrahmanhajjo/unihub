import { Schema, model, Document } from 'mongoose';

// Semester (maps to SQL `semester`).
export interface ISemester extends Document {
  semesterName: string;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const semesterSchema = new Schema<ISemester>(
  {
    semesterName: { type: String, required: [true, 'Semester name is required'], trim: true },
    startDate: { type: Date, required: [true, 'Start date is required'] },
    endDate: { type: Date, required: [true, 'End date is required'] },
  },
  { timestamps: true }
);

// Model-level guarantee that endDate is after startDate (mirrors the SQL CHECK).
// Runs on .save() — controllers use .save() for updates so this always applies.
semesterSchema.pre('validate', function (this: ISemester, next) {
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    this.invalidate('endDate', 'End date must be after start date');
  }
  next();
});

export default model<ISemester>('Semester', semesterSchema);
