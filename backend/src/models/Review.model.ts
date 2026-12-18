import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { baseSchemaOptions } from './schemaHelpers.js';

export interface IReview extends Document {
  productId: Types.ObjectId;
  userId: Types.ObjectId | null;
  authorName: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    authorName: { type: String, required: true, trim: true, maxlength: 120 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: null, trim: true, maxlength: 160 },
    comment: { type: String, required: true, trim: true },
    isVerifiedPurchase: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: true },
  },
  baseSchemaOptions
);

ReviewSchema.index({ productId: 1, isApproved: 1 });

export const ReviewModel = mongoose.model<IReview>('Review', ReviewSchema);
