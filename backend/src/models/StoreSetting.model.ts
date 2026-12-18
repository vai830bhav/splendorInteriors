import mongoose, { Schema, type Document } from 'mongoose';
import { baseSchemaOptions } from './schemaHelpers.js';

export interface IStoreSetting extends Document {
  key: string;
  value: string;
  group: string;
  createdAt: Date;
  updatedAt: Date;
}

const StoreSettingSchema = new Schema<IStoreSetting>(
  {
    key: { type: String, required: true, unique: true, trim: true, maxlength: 100 },
    value: { type: String, required: true },
    group: { type: String, default: 'general', trim: true, maxlength: 60 },
  },
  baseSchemaOptions
);

export const StoreSettingModel = mongoose.model<IStoreSetting>(
  'StoreSetting',
  StoreSettingSchema
);
