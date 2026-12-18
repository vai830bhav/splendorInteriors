import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { baseSchemaOptions } from './schemaHelpers.js';

export interface IProductImage {
  _id: Types.ObjectId;
  id?: string;
  url: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface IProductVariant {
  _id: Types.ObjectId;
  id?: string;
  sku: string;
  colorName: string;
  colorHex: string | null;
  size: string;
  material: string | null;
  finish: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
}

export interface IProduct extends Document {
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  basePrice: number;
  compareAtPrice: number | null;
  categoryId: Types.ObjectId;
  material: string;
  dimensions: string;
  finish: string | null;
  warranty: string | null;
  deliveryDays: string | null;
  isCustomizable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isDemo: boolean;
  isActive: boolean;
  popularityScore: number;
  ratingAvg: number;
  reviewCount: number;
  stock: number;
  metaTitle: string | null;
  metaDescription: string | null;
  images: IProductImage[];
  variants: IProductVariant[];
  createdAt: Date;
  updatedAt: Date;
}

const ProductImageSchema = new Schema<IProductImage>(
  {
    url: { type: String, required: true, trim: true, maxlength: 600 },
    altText: { type: String, default: null, trim: true, maxlength: 255 },
    sortOrder: { type: Number, default: 0 },
    isPrimary: { type: Boolean, default: false },
  },
  {
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        if (ret._id) {
          ret.id = String(ret._id);
          delete (ret as unknown as Record<string, unknown>)._id;
        }
        return ret;
      },
    },
  }
);

const ProductVariantSchema = new Schema<IProductVariant>(
  {
    sku: { type: String, required: true, trim: true, uppercase: true, maxlength: 100 },
    colorName: { type: String, required: true, trim: true, maxlength: 80 },
    colorHex: { type: String, default: null, trim: true, maxlength: 16 },
    size: { type: String, required: true, trim: true, maxlength: 80 },
    material: { type: String, default: null, trim: true, maxlength: 120 },
    finish: { type: String, default: null, trim: true, maxlength: 120 },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: null, min: 0 },
    stock: { type: Number, default: 5, min: 0 },
    imageUrl: { type: String, default: null, trim: true, maxlength: 600 },
    isActive: { type: Boolean, default: true },
  },
  {
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        if (ret._id) {
          ret.id = String(ret._id);
          delete (ret as unknown as Record<string, unknown>)._id;
        }
        return ret;
      },
    },
  }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 220 },
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 80 },
    shortDescription: { type: String, required: true, trim: true, maxlength: 400 },
    description: { type: String, required: true, trim: true },
    basePrice: { type: Number, required: true, min: 0, index: true },
    compareAtPrice: { type: Number, default: null, min: 0 },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    material: { type: String, required: true, trim: true, maxlength: 160 },
    dimensions: { type: String, required: true, trim: true, maxlength: 160 },
    finish: { type: String, default: null, trim: true, maxlength: 120 },
    warranty: { type: String, default: null, trim: true, maxlength: 120 },
    deliveryDays: { type: String, default: '4 - 7 business days', trim: true, maxlength: 80 },
    isCustomizable: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isDemo: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    popularityScore: { type: Number, default: 0, index: true },
    ratingAvg: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
    stock: { type: Number, default: 10, min: 0 },
    metaTitle: { type: String, default: null, trim: true, maxlength: 200 },
    metaDescription: { type: String, default: null, trim: true, maxlength: 400 },
    images: { type: [ProductImageSchema], default: [] },
    variants: { type: [ProductVariantSchema], default: [] },
  },
  baseSchemaOptions
);

ProductSchema.virtual('category', {
  ref: 'Category',
  localField: 'categoryId',
  foreignField: '_id',
  justOne: true,
});

ProductSchema.index({ name: 'text', shortDescription: 'text', material: 'text' });
ProductSchema.index({ isFeatured: 1, isActive: 1 });
ProductSchema.index({ isBestSeller: 1, isActive: 1 });
ProductSchema.index({ isNewArrival: 1, isActive: 1 });

export const ProductModel = mongoose.model<IProduct>('Product', ProductSchema);
