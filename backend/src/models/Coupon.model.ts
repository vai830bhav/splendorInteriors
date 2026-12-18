import mongoose, { Schema, type Document } from 'mongoose';
import { baseSchemaOptions } from './schemaHelpers.js';

export type DiscountType = 'PERCENT' | 'FIXED';

export interface ICoupon extends Document {
  code: string;
  description: string | null;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 60,
    },
    description: { type: String, default: null, trim: true, maxlength: 255 },
    discountType: { type: String, enum: ['PERCENT', 'FIXED'], required: true },
    discountValue: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: null, min: 0 },
    usageLimit: { type: Number, default: null, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date, default: null },
  },
  baseSchemaOptions
);

CouponSchema.index({ code: 1, isActive: 1 });

export const CouponModel = mongoose.model<ICoupon>('Coupon', CouponSchema);
