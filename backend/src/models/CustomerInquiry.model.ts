import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { baseSchemaOptions } from './schemaHelpers.js';

export type InquiryType = 'GENERAL' | 'CUSTOM_ORDER' | 'INTERIOR_DESIGN' | 'PRODUCT';
export type InquiryStatus = 'New' | 'Contacted' | 'Converted' | 'Closed';

export interface ICustomerInquiry extends Document {
  name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  inquiryType: InquiryType;
  productId: Types.ObjectId | null;
  productName: string | null;
  status: InquiryStatus;
  adminNotes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerInquirySchema = new Schema<ICustomerInquiry>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, default: null, lowercase: true, trim: true, maxlength: 191 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true },
    inquiryType: {
      type: String,
      enum: ['GENERAL', 'CUSTOM_ORDER', 'INTERIOR_DESIGN', 'PRODUCT'],
      default: 'GENERAL',
    },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', default: null },
    productName: { type: String, default: null, trim: true, maxlength: 200 },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Converted', 'Closed'],
      default: 'New',
      index: true,
    },
    adminNotes: { type: String, default: null },
  },
  baseSchemaOptions
);

CustomerInquirySchema.virtual('product', {
  ref: 'Product',
  localField: 'productId',
  foreignField: '_id',
  justOne: true,
});

CustomerInquirySchema.index({ createdAt: -1 });

export const CustomerInquiryModel = mongoose.model<ICustomerInquiry>(
  'CustomerInquiry',
  CustomerInquirySchema
);
