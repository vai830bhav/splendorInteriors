import mongoose, { Schema, type Document } from 'mongoose';
import { baseSchemaOptions } from './schemaHelpers.js';

export interface INewsletterSubscriber extends Document {
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const NewsletterSubscriberSchema = new Schema<INewsletterSubscriber>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 191,
    },
  },
  baseSchemaOptions
);

export const NewsletterSubscriberModel = mongoose.model<INewsletterSubscriber>(
  'NewsletterSubscriber',
  NewsletterSubscriberSchema
);
