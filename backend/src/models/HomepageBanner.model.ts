import mongoose, { Schema, type Document } from 'mongoose';
import { baseSchemaOptions } from './schemaHelpers.js';

export type BannerPlacement = 'HERO' | 'PROMO_PRIMARY' | 'PROMO_SECONDARY' | 'INSPIRATION';

export interface IHomepageBanner extends Document {
  title: string;
  subtitle: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  imageUrl: string;
  placement: BannerPlacement;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HomepageBannerSchema = new Schema<IHomepageBanner>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    subtitle: { type: String, default: null, trim: true, maxlength: 400 },
    ctaText: { type: String, default: null, trim: true, maxlength: 80 },
    ctaLink: { type: String, default: null, trim: true, maxlength: 255 },
    imageUrl: { type: String, required: true, trim: true, maxlength: 600 },
    placement: {
      type: String,
      enum: ['HERO', 'PROMO_PRIMARY', 'PROMO_SECONDARY', 'INSPIRATION'],
      default: 'HERO',
    },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  baseSchemaOptions
);

HomepageBannerSchema.index({ placement: 1, isActive: 1 });

export const HomepageBannerModel = mongoose.model<IHomepageBanner>(
  'HomepageBanner',
  HomepageBannerSchema
);
