import { Router } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { z } from 'zod';
import {
  CategoryModel,
  CouponModel,
  CustomerInquiryModel,
  HomepageBannerModel,
  ProductModel,
  StoreSettingModel,
  UserModel,
  type IProduct,
} from '../models/index.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { saveProductImage } from '../services/storage.service.js';
import { getAllSettingsMap } from '../services/settings.service.js';
import { slugify } from '../utils/slug.js';

const router = Router();
router.use(requireAuth, requireAdmin);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError('Only JPG, PNG, and WebP images are allowed.', 400, 'INVALID_FILE_TYPE'));
    }
  },
});

function formatAdminProduct(
  p: IProduct & { category?: { id?: string; _id?: unknown; name: string; slug: string } | null }
) {
  const json = p.toJSON() as Record<string, unknown>;
  return {
    ...json,
    id: String(p._id),
    categoryId: String(p.categoryId),
    category: p.category
      ? {
          id: String(p.category.id || p.category._id),
          name: p.category.name,
          slug: p.category.slug,
        }
      : undefined,
    images: (p.images || [])
      .slice()
      .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder)
      .map((img) => ({
        id: String(img._id),
        url: img.url,
        altText: img.altText,
        sortOrder: img.sortOrder,
        isPrimary: img.isPrimary,
      })),
    variants: (p.variants || []).map((v) => ({
      id: String(v._id),
      productId: String(p._id),
      sku: v.sku,
      colorName: v.colorName,
      colorHex: v.colorHex,
      size: v.size,
      material: v.material,
      finish: v.finish,
      price: v.price,
      compareAtPrice: v.compareAtPrice,
      stock: v.stock,
      imageUrl: v.imageUrl,
      isActive: v.isActive,
    })),
  };
}

function normalizeLegacyInquiryStatus(status: string): 'New' | 'Contacted' | 'Converted' | 'Closed' {
  if (status === 'NEW') return 'New';
  if (status === 'IN_PROGRESS') return 'Contacted';
  if (status === 'RESOLVED') return 'Closed';
  if (status === 'New' || status === 'Contacted' || status === 'Converted' || status === 'Closed') {
    return status;
  }
  return 'New';
}

router.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const [
      totalInquiries,
      newInquiries,
      totalProducts,
      totalCategories,
      totalCustomers,
      recentInquiries,
      lowStockProducts,
    ] = await Promise.all([
      CustomerInquiryModel.countDocuments(),
      CustomerInquiryModel.countDocuments({ status: { $in: ['New', 'NEW'] } }),
      ProductModel.countDocuments(),
      CategoryModel.countDocuments(),
      UserModel.countDocuments({ role: 'CUSTOMER' }),
      CustomerInquiryModel.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('product', 'name slug'),
      ProductModel.find({ stock: { $lte: 4 }, isActive: true })
        .sort({ stock: 1 })
        .limit(6)
        .select('name sku stock'),
    ]);

    res.json({
      success: true,
      stats: {
        totalInquiries,
        newInquiries,
        totalProducts,
        totalCategories,
        totalCustomers,
      },
      recentInquiries: recentInquiries.map((inq) => {
        const json = inq.toJSON() as Record<string, unknown>;
        return {
          ...json,
          status: normalizeLegacyInquiryStatus(String(inq.status)),
        };
      }),
      lowStockProducts: lowStockProducts.map((p) => ({
        id: p.id,
        name: p.name,
        sku: p.sku,
        stock: p.stock,
      })),
    });
  })
);

router.post(
  '/upload',
  upload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Please attach an image file.', 400, 'MISSING_FILE');
    }
    const result = await saveProductImage(req.file);
    res.status(201).json({ success: true, ...result });
  })
);

// --- Products ---
const productVariantInputSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(2).max(100),
  colorName: z.string().trim().min(1).max(80),
  colorHex: z.string().trim().max(16).optional().nullable(),
  size: z.string().trim().min(1).max(80),
  material: z.string().trim().max(120).optional().nullable(),
  finish: z.string().trim().max(120).optional().nullable(),
  price: z.number().positive(),
  compareAtPrice: z.number().positive().optional().nullable(),
  stock: z.number().int().min(0).default(5),
  imageUrl: z.string().trim().max(600).optional().nullable(),
  isActive: z.boolean().default(true),
});

const productInputSchema = z.object({
  name: z.string().trim().min(2).max(200),
  slug: z.string().trim().max(220).optional(),
  sku: z.string().trim().min(2).max(80),
  shortDescription: z.string().trim().min(5).max(400),
  description: z.string().trim().min(10),
  basePrice: z.number().positive(),
  compareAtPrice: z.number().positive().optional().nullable(),
  categoryId: z.string().trim().min(1),
  material: z.string().trim().min(2).max(160),
  dimensions: z.string().trim().min(2).max(160),
  finish: z.string().trim().max(120).optional().nullable(),
  warranty: z.string().trim().max(120).optional().nullable(),
  deliveryDays: z.string().trim().max(80).optional().nullable(),
  isCustomizable: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  isDemo: z.boolean().default(false),
  isActive: z.boolean().default(true),
  stock: z.number().int().min(0).default(10),
  metaTitle: z.string().trim().max(200).optional().nullable(),
  metaDescription: z.string().trim().max(400).optional().nullable(),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(1).max(600),
        altText: z.string().trim().max(255).optional().nullable(),
        sortOrder: z.number().int().min(0).default(0),
        isPrimary: z.boolean().default(false),
      })
    )
    .min(1, 'At least one product image is required'),
  variants: z.array(productVariantInputSchema).optional().default([]),
});

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const filter = search
      ? {
          $or: [
            { name: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
            { sku: new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') },
          ],
        }
      : {};

    const products = await ProductModel.find(filter)
      .sort({ createdAt: -1 })
      .populate('category', 'name slug');

    res.json({
      success: true,
      products: products.map((p) => formatAdminProduct(p as never)),
    });
  })
);

router.post(
  '/products',
  asyncHandler(async (req, res) => {
    const data = productInputSchema.parse(req.body);
    if (!mongoose.isValidObjectId(data.categoryId)) {
      throw new AppError('Invalid category ID.', 400);
    }

    const computedSlug =
      data.slug && data.slug.length > 0 ? slugify(data.slug) : slugify(data.name);

    const created = await ProductModel.create({
      name: data.name,
      slug: computedSlug,
      sku: data.sku.toUpperCase(),
      shortDescription: data.shortDescription,
      description: data.description,
      basePrice: data.basePrice,
      compareAtPrice: data.compareAtPrice ?? null,
      categoryId: data.categoryId,
      material: data.material,
      dimensions: data.dimensions,
      finish: data.finish || null,
      warranty: data.warranty || null,
      deliveryDays: data.deliveryDays || '4 - 7 business days',
      isCustomizable: data.isCustomizable,
      isFeatured: data.isFeatured,
      isBestSeller: data.isBestSeller,
      isNewArrival: data.isNewArrival,
      isDemo: data.isDemo,
      isActive: data.isActive,
      stock: data.stock,
      metaTitle: data.metaTitle || data.name,
      metaDescription: data.metaDescription || data.shortDescription,
      images: data.images.map((img, idx) => ({
        url: img.url,
        altText: img.altText || data.name,
        sortOrder: img.sortOrder ?? idx,
        isPrimary: idx === 0 ? true : img.isPrimary,
      })),
      variants: data.variants.map((v) => ({
        sku: v.sku.toUpperCase(),
        colorName: v.colorName,
        colorHex: v.colorHex || null,
        size: v.size,
        material: v.material || null,
        finish: v.finish || null,
        price: v.price,
        compareAtPrice: v.compareAtPrice ?? null,
        stock: v.stock,
        imageUrl: v.imageUrl || null,
        isActive: v.isActive,
      })),
    });

    await created.populate('category', 'name slug');
    res.status(201).json({ success: true, product: formatAdminProduct(created as never) });
  })
);

router.put(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid product ID.', 400);

    const data = productInputSchema.parse(req.body);
    if (!mongoose.isValidObjectId(data.categoryId)) {
      throw new AppError('Invalid category ID.', 400);
    }

    const computedSlug =
      data.slug && data.slug.length > 0 ? slugify(data.slug) : slugify(data.name);

    const updated = await ProductModel.findByIdAndUpdate(
      id,
      {
        name: data.name,
        slug: computedSlug,
        sku: data.sku.toUpperCase(),
        shortDescription: data.shortDescription,
        description: data.description,
        basePrice: data.basePrice,
        compareAtPrice: data.compareAtPrice ?? null,
        categoryId: data.categoryId,
        material: data.material,
        dimensions: data.dimensions,
        finish: data.finish || null,
        warranty: data.warranty || null,
        deliveryDays: data.deliveryDays || null,
        isCustomizable: data.isCustomizable,
        isFeatured: data.isFeatured,
        isBestSeller: data.isBestSeller,
        isNewArrival: data.isNewArrival,
        isDemo: data.isDemo,
        isActive: data.isActive,
        stock: data.stock,
        metaTitle: data.metaTitle || data.name,
        metaDescription: data.metaDescription || data.shortDescription,
        images: data.images.map((img, idx) => ({
          url: img.url,
          altText: img.altText || data.name,
          sortOrder: img.sortOrder ?? idx,
          isPrimary: idx === 0 ? true : img.isPrimary,
        })),
        variants: data.variants.map((v) => ({
          sku: v.sku.toUpperCase(),
          colorName: v.colorName,
          colorHex: v.colorHex || null,
          size: v.size,
          material: v.material || null,
          finish: v.finish || null,
          price: v.price,
          compareAtPrice: v.compareAtPrice ?? null,
          stock: v.stock,
          imageUrl: v.imageUrl || null,
          isActive: v.isActive,
        })),
      },
      { new: true }
    ).populate('category', 'name slug');

    if (!updated) throw new AppError('Product not found.', 404);
    res.json({ success: true, product: formatAdminProduct(updated as never) });
  })
);

router.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid product ID.', 400);

    await ProductModel.findByIdAndDelete(id);
    return res.json({ success: true });
  })
);

router.patch(
  '/inventory/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid product ID.', 400);

    const data = z
      .object({
        stock: z.number().int().min(0).max(100000),
        variantId: z.string().trim().optional(),
      })
      .parse(req.body);

    let updated: IProduct | null = null;
    if (data.variantId) {
      if (!mongoose.isValidObjectId(data.variantId)) {
        throw new AppError('Invalid variant ID.', 400);
      }
      updated = await ProductModel.findOneAndUpdate(
        { _id: id, 'variants._id': data.variantId },
        { $set: { 'variants.$.stock': data.stock } },
        { new: true }
      ).populate('category', 'name slug');
      if (!updated) throw new AppError('Variant not found for product.', 404);
    } else {
      updated = await ProductModel.findByIdAndUpdate(
        id,
        { stock: data.stock },
        { new: true }
      ).populate('category', 'name slug');
      if (!updated) throw new AppError('Product not found.', 404);
    }

    res.json({ success: true, product: formatAdminProduct(updated as never) });
  })
);

router.patch(
  '/products/:id/flags',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid product ID.', 400);

    const data = z
      .object({
        isFeatured: z.boolean().optional(),
        isBestSeller: z.boolean().optional(),
        isNewArrival: z.boolean().optional(),
        isActive: z.boolean().optional(),
      })
      .parse(req.body);

    const product = await ProductModel.findByIdAndUpdate(id, data, { new: true }).populate(
      'category',
      'name slug'
    );
    if (!product) throw new AppError('Product not found.', 404);

    res.json({ success: true, product: formatAdminProduct(product as never) });
  })
);

// --- Categories ---
const categorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(140).optional(),
  description: z.string().trim().max(1000).optional().nullable(),
  imageUrl: z.string().trim().min(1).max(500),
  displayOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const [categories, counts] = await Promise.all([
      CategoryModel.find().sort({ displayOrder: 1 }),
      ProductModel.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
        { $group: { _id: '$categoryId', count: { $sum: 1 } } },
      ]),
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    res.json({
      success: true,
      categories: categories.map((c) => ({
        ...c.toJSON(),
        _count: { products: countMap.get(c.id) ?? 0 },
      })),
    });
  })
);

router.post(
  '/categories',
  asyncHandler(async (req, res) => {
    const data = categorySchema.parse(req.body);
    const category = await CategoryModel.create({
      name: data.name,
      slug: data.slug ? slugify(data.slug) : slugify(data.name),
      description: data.description || null,
      imageUrl: data.imageUrl,
      displayOrder: data.displayOrder,
      isActive: data.isActive,
    });
    res.status(201).json({ success: true, category });
  })
);

router.put(
  '/categories/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid category ID.', 400);
    const data = categorySchema.parse(req.body);
    const category = await CategoryModel.findByIdAndUpdate(
      id,
      {
        name: data.name,
        slug: data.slug ? slugify(data.slug) : slugify(data.name),
        description: data.description || null,
        imageUrl: data.imageUrl,
        displayOrder: data.displayOrder,
        isActive: data.isActive,
      },
      { new: true }
    );
    if (!category) throw new AppError('Category not found.', 404);
    res.json({ success: true, category });
  })
);

router.delete(
  '/categories/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid category ID.', 400);
    const count = await ProductModel.countDocuments({ categoryId: id });
    if (count > 0) {
      throw new AppError(
        `Cannot delete category with ${count} assigned products. Reassign products first.`,
        400
      );
    }
    await CategoryModel.findByIdAndDelete(id);
    res.json({ success: true });
  })
);

// --- Customers ---
router.get(
  '/customers',
  asyncHandler(async (_req, res) => {
    const customers = await UserModel.find({ role: 'CUSTOMER' })
      .sort({ createdAt: -1 })
      .select('name email phone isActive createdAt');

    const formatted = customers.map((c) => ({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      isActive: c.isActive,
      createdAt: c.createdAt,
    }));

    res.json({ success: true, customers: formatted });
  })
);

// --- Inquiries ---
router.get(
  '/inquiries',
  asyncHandler(async (req, res) => {
    const statusParam = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const filter = statusParam ? { status: statusParam } : {};

    const inquiries = await CustomerInquiryModel.find(filter)
      .sort({ createdAt: -1 })
      .populate('product', 'name slug');

    res.json({
      success: true,
      inquiries: inquiries.map((i) => {
        const json = i.toJSON() as Record<string, unknown>;
        return {
          ...json,
          status: normalizeLegacyInquiryStatus(String(i.status)),
        };
      }),
    });
  })
);

router.patch(
  '/inquiries/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid inquiry ID.', 400);
    const data = z
      .object({
        status: z.enum(['New', 'Contacted', 'Converted', 'Closed']),
        adminNotes: z.string().trim().max(2000).optional().nullable(),
      })
      .parse(req.body);

    const inquiry = await CustomerInquiryModel.findByIdAndUpdate(
      id,
      {
        status: data.status,
        ...(data.adminNotes !== undefined ? { adminNotes: data.adminNotes } : {}),
      },
      { new: true }
    ).populate('product', 'name slug');
    if (!inquiry) throw new AppError('Inquiry not found.', 404);
    res.json({ success: true, inquiry });
  })
);

router.delete(
  '/inquiries/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid inquiry ID.', 400);

    const deleted = await CustomerInquiryModel.findByIdAndDelete(id);
    if (!deleted) throw new AppError('Inquiry not found.', 404);
    res.json({ success: true });
  })
);

// --- Banners ---
const bannerSchema = z.object({
  title: z.string().trim().min(2).max(200),
  subtitle: z.string().trim().max(400).optional().nullable(),
  ctaText: z.string().trim().max(80).optional().nullable(),
  ctaLink: z.string().trim().max(255).optional().nullable(),
  imageUrl: z.string().trim().min(1).max(600),
  placement: z.enum(['HERO', 'PROMO_PRIMARY', 'PROMO_SECONDARY', 'INSPIRATION']).default('HERO'),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

router.get(
  '/banners',
  asyncHandler(async (_req, res) => {
    const banners = await HomepageBannerModel.find().sort({ placement: 1, sortOrder: 1 });
    res.json({ success: true, banners: banners.map((b) => b.toJSON()) });
  })
);

router.post(
  '/banners',
  asyncHandler(async (req, res) => {
    const data = bannerSchema.parse(req.body);
    const banner = await HomepageBannerModel.create(data);
    res.status(201).json({ success: true, banner });
  })
);

router.put(
  '/banners/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid banner ID.', 400);
    const data = bannerSchema.parse(req.body);
    const banner = await HomepageBannerModel.findByIdAndUpdate(id, data, { new: true });
    if (!banner) throw new AppError('Banner not found.', 404);
    res.json({ success: true, banner });
  })
);

router.delete(
  '/banners/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid banner ID.', 400);
    await HomepageBannerModel.findByIdAndDelete(id);
    res.json({ success: true });
  })
);

// --- Promotional Coupons (Reference / Showroom Offers, not checkout discounts) ---
const couponSchema = z.object({
  code: z.string().trim().min(2).max(60),
  description: z.string().trim().max(255).optional().nullable(),
  discountType: z.enum(['PERCENT', 'FIXED']),
  discountValue: z.number().positive(),
  minOrderAmount: z.number().min(0).default(0),
  maxDiscount: z.number().positive().optional().nullable(),
  usageLimit: z.number().int().positive().optional().nullable(),
  isActive: z.boolean().default(true),
});

router.get(
  '/coupons',
  asyncHandler(async (_req, res) => {
    const coupons = await CouponModel.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons: coupons.map((c) => c.toJSON()) });
  })
);

router.post(
  '/coupons',
  asyncHandler(async (req, res) => {
    const data = couponSchema.parse(req.body);
    const coupon = await CouponModel.create({ ...data, code: data.code.toUpperCase() });
    res.status(201).json({ success: true, coupon });
  })
);

router.delete(
  '/coupons/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) throw new AppError('Invalid coupon ID.', 400);
    await CouponModel.findByIdAndDelete(id);
    res.json({ success: true });
  })
);

// --- Store Settings ---
router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const settings = await getAllSettingsMap();
    res.json({ success: true, settings });
  })
);

router.put(
  '/settings',
  asyncHandler(async (req, res) => {
    const schema = z.record(z.string().max(100), z.string().max(10000));
    const updates = schema.parse(req.body);

    await Promise.all(
      Object.entries(updates).map(([key, value]) =>
        StoreSettingModel.updateOne(
          { key },
          { $set: { value, group: 'store' } },
          { upsert: true }
        )
      )
    );

    const settings = await getAllSettingsMap();
    res.json({ success: true, settings });
  })
);

export default router;
