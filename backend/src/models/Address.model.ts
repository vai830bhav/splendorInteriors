import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { baseSchemaOptions } from './schemaHelpers.js';

export interface IAddress extends Document {
  userId: Types.ObjectId;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    line1: { type: String, required: true, trim: true, maxlength: 255 },
    line2: { type: String, default: null, trim: true, maxlength: 255 },
    city: { type: String, required: true, trim: true, maxlength: 100 },
    state: { type: String, required: true, trim: true, maxlength: 100 },
    pinCode: { type: String, required: true, trim: true, maxlength: 10 },
    isDefault: { type: Boolean, default: false },
  },
  baseSchemaOptions
);

export const AddressModel = mongoose.model<IAddress>('Address', AddressSchema);
