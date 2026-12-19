import mongoose, { Schema, type Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import { baseSchemaOptions } from './schemaHelpers.js';

export type UserRole = 'CUSTOMER' | 'ADMIN' | 'SUPER_ADMIN';

export type AuthProvider = 'LOCAL' | 'GOOGLE';

export interface IUser extends Document {
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string | null;
  googleId: string | null;
  authProvider: AuthProvider;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 191,
    },
    phone: { type: String, default: null, trim: true, maxlength: 20 },
    passwordHash: { type: String, default: null },
    googleId: { type: String, default: null, index: true },
    authProvider: {
      type: String,
      enum: ['LOCAL', 'GOOGLE'],
      default: 'LOCAL',
    },
    role: {
      type: String,
      enum: ['CUSTOMER', 'ADMIN', 'SUPER_ADMIN'],
      default: 'CUSTOMER',
      index: true,
    },
    isActive: { type: Boolean, default: true },
  },
  baseSchemaOptions
);

UserSchema.methods.comparePassword = async function (candidate: string): Promise<boolean> {
  if (!this.passwordHash) return false;
  return bcrypt.compare(candidate, this.passwordHash);
};

export const UserModel = mongoose.model<IUser>('User', UserSchema);
