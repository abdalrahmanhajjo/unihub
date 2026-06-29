import { Schema, model, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export type UserRole = 'Student' | 'Instructor' | 'Admin';

/**
 * User — central authentication entity (maps to the SQL `users` table).
 * Students and Instructors can be linked to a User document via their `user` ref.
 */
export interface IUser extends Document {
  username: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Username must be at least 3 characters'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // excluded from query results unless explicitly selected
    },
    role: {
      type: String,
      required: true,
      enum: {
        values: ['Student', 'Instructor', 'Admin'],
        message: 'Role must be Student, Instructor, or Admin',
      },
      default: 'Student',
    },
  },
  { timestamps: true }
);

// Hash the password before saving — only when it was set or changed.
userSchema.pre('save', async function (this: IUser, next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err as Error);
  }
});

// Compare a plaintext candidate against the stored hash (used at login).
userSchema.methods.comparePassword = function (this: IUser, candidate: string): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

export default model<IUser>('User', userSchema);
