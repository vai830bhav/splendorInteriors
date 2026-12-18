import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { baseSchemaOptions } from './schemaHelpers.js';

export interface ICategory extends Document {
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
  parentId: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 140 },
    description: { type: String, default: null },
    imageUrl: { type: String, required: true, trim: true, maxlength: 500 },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
    parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  },
  baseSchemaOptions
);

export const CategoryModel = mongoose.model<ICategory>('Category', CategorySchema);
