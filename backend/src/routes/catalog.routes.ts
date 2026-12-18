import { Router } from 'express';
import mongoose, { type FilterQuery } from 'mongoose';
import { z } from 'zod';
import {
  CategoryModel,
  HomepageBannerModel,
  NewsletterSubscriberModel,
  ProductModel,
  ReviewModel,
  type IProduct,
} from '../models/index.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import { optionalAuth } from '../middleware/auth.js';
import { checkPinCodeServiceability } from '../utils/pricing.js';
import { getPublicConfig } from '../services/settings.service.js';
import { inquiryLimiter } from '../middleware/rateLimit.js';

const router = Router();
export const categoriesRouter = Router();

function formatProductForClient(
  p: IProduct & { category?: { id?: string; _id?: unknown; name: string; slug: string } | null }
) {
  const json = p.toJSON() as Record<string, unknown>;
  const sortedImages = [...(p.images || [])]
    .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder)
    .map((img) => ({
      id: String(img._id),
      url: img.url,
      altText: img.altText,
      sortOrder: img.sortOrder,
      isPrimary: img.isPrimary,
    }));

  const activeVariants = (p.variants || [])
    .filter((v) => v.isActive)
    .map((v) => ({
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
    }));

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
    images: sortedImages,
    variants: activeVariants,
  };
}

router.get(
  '/config/public',
  asyncHandler(async (_req, res) => {
    const config = await getPublicConfig();
    res.json({ success: true, config });
  })
);

router.get(
  '/banners',
  asyncHandler(async (_req, res) => {
    const banners = await HomepageBannerModel.find({ isActive: true }).sort({
      placement: 1,
      sortOrder: 1,
    });
    res.json({ success: true, banners });
  })
);

categoriesRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [categories, counts] = await Promise.all([
      CategoryModel.find({ isActive: true }).sort({ displayOrder: 1 }),
      ProductModel.aggregate<{ _id: mongoose.Types.ObjectId; count: number }>([
        { $match: { isActive: true } },
        { $group: { _id: '$categoryId', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
    const formatted = categories.map((cat) => ({
      ...cat.toJSON(),
      _count: { products: countMap.get(cat.id) ?? 0 },
    }));

    res.json({ success: true, categories: formatted });
  })
);

categoriesRouter.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const category = await CategoryModel.findOne({
      slug: String(req.params.slug),
      isActive: true,
    });
    if (!category) {
      throw new AppError('Category not found.', 404, 'CATEGORY_NOT_FOUND');
    }

    const productCount = await ProductModel.countDocuments({
      categoryId: category._id,
      isActive: true,
    });

    res.json({
      success: true,
      category: {
        ...category.toJSON(),
        _count: { products: productCount },
      },
    });
  })
);

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'popular';
    const featured = req.query.featured === 'true';
    const bestSeller = req.query.bestSeller === 'true';
    const newArrival = req.query.newArrival === 'true';
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(48, Math.max(1, Number(req.query.limit || 12)));

    const filter: FilterQuery<IProduct> = { isActive: true };

    if (categorySlug) {
      const cat = await CategoryModel.findOne({ slug: categorySlug }).select('_id').lean();
      if (!cat) {
        return res.json({
          success: true,
          products: [],
          pagination: { page, limit, total: 0, totalPages: 1 },
        });
      }
      filter.categoryId = cat._id;
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      const matchingCats = await CategoryModel.find({ name: regex }).select('_id').lean();
      filter.$or = [
        { name: regex },
        { shortDescription: regex },
        { material: regex },
        ...(matchingCats.length > 0 ? [{ categoryId: { $in: matchingCats.map((c) => c._id) } }] : []),
      ];
    }

    if (Number.isFinite(minPrice) || Number.isFinite(maxPrice)) {
      const priceFilter: { $gte?: number; $lte?: number } = {};
      if (Number.isFinite(minPrice)) priceFilter.$gte = minPrice;
      if (Number.isFinite(maxPrice)) priceFilter.$lte = maxPrice;
      filter.basePrice = priceFilter;
    }

    if (featured) filter.isFeatured = true;
    if (bestSeller) filter.isBestSeller = true;
    if (newArrival) filter.isNewArrival = true;

    let sortObj: Record<string, 1 | -1> = { popularityScore: -1, createdAt: -1 };
    if (sort === 'price_asc') sortObj = { basePrice: 1 };
    else if (sort === 'price_desc') sortObj = { basePrice: -1 };
    else if (sort === 'newest') sortObj = { createdAt: -1 };
    else if (sort === 'rating') sortObj = { ratingAvg: -1, reviewCount: -1 };

    const [total, products] = await Promise.all([
      ProductModel.countDocuments(filter),
      ProductModel.find(filter)
        .sort(sortObj)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('category', 'name slug'),
    ]);

    res.json({
      success: true,
      products: products.map((p) => formatProductForClient(p as never)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  })
);

router.get(
  '/products/:slug',
  asyncHandler(async (req, res) => {
    const product = await ProductModel.findOne({
      slug: String(req.params.slug),
      isActive: true,
    }).populate('category', 'name slug');

    if (!product) {
      throw new AppError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
    }

    const [reviews, relatedProducts, complementaryProducts] = await Promise.all([
      ReviewModel.find({ productId: product._id, isApproved: true })
        .sort({ createdAt: -1 })
        .limit(25),
      ProductModel.find({
        isActive: true,
        categoryId: product.categoryId,
        _id: { $ne: product._id },
      })
        .sort({ popularityScore: -1 })
        .limit(4)
        .populate('category', 'name slug'),
      ProductModel.find({
        isActive: true,
        categoryId: { $ne: product.categoryId },
        _id: { $ne: product._id },
      })
        .sort({ isBestSeller: -1, popularityScore: -1 })
        .limit(3)
        .populate('category', 'name slug'),
    ]);

    res.json({
      success: true,
      product: {
        ...formatProductForClient(product as never),
        reviews: reviews.map((r) => r.toJSON()),
      },
      relatedProducts: relatedProducts.map((p) => formatProductForClient(p as never)),
      frequentlyBoughtTogether: complementaryProducts.map((p) => formatProductForClient(p as never)),
    });
  })
);

router.post(
  '/products/:id/reviews',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const productId = String(req.params.id);
    if (!mongoose.isValidObjectId(productId)) throw new AppError('Invalid product ID.', 400);

    const schema = z.object({
      authorName: z.string().trim().min(2).max(120),
      rating: z.number().int().min(1).max(5),
      title: z.string().trim().max(160).optional(),
      comment: z.string().trim().min(5).max(2000),
    });
    const data = schema.parse(req.body);

    const product = await ProductModel.findById(productId);
    if (!product) throw new AppError('Product not found.', 404);

    const review = await ReviewModel.create({
      productId: product._id,
      userId: req.user?.id ?? null,
      authorName: data.authorName,
      rating: data.rating,
      title: data.title || null,
      comment: data.comment,
      isVerifiedPurchase: false,
      isApproved: true,
    });

    const stats = await ReviewModel.aggregate<{ avgRating: number; count: number }>([
      { $match: { productId: product._id, isApproved: true } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]);

    const avg = stats[0]?.avgRating ?? 0;
    const count = stats[0]?.count ?? 0;

    await ProductModel.findByIdAndUpdate(product._id, {
      ratingAvg: Number(avg.toFixed(2)),
      reviewCount: count,
    });

    res.status(201).json({ success: true, review });
  })
);

router.get('/delivery-check', (req, res) => {
  const pinCode = typeof req.query.pinCode === 'string' ? req.query.pinCode : '';
  const result = checkPinCodeServiceability(pinCode);
  res.json({ success: true, result });
});

router.post(
  '/newsletter',
  inquiryLimiter,
  asyncHandler(async (req, res) => {
    const schema = z.object({
      email: z.string().trim().email().max(191),
    });
    const { email } = schema.parse(req.body);
    await NewsletterSubscriberModel.updateOne(
      { email: email.toLowerCase() },
      { $setOnInsert: { email: email.toLowerCase() } },
      { upsert: true }
    );
    res.status(201).json({
      success: true,
      message: 'Thank you for subscribing to Splendor Interiors design updates.',
    });
  })
);

export default router;
