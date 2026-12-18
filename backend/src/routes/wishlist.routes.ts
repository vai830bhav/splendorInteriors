import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { ProductModel, WishlistModel } from '../models/index.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const wishlistRows = await WishlistModel.find({ userId: req.user!.id }).sort({ createdAt: -1 });
    const productIds = wishlistRows.map((w) => w.productId);
    const products =
      productIds.length > 0
        ? await ProductModel.find({ _id: { $in: productIds }, isActive: true }).populate(
            'category',
            'name slug'
          )
        : [];

    const prodMap = new Map(products.map((p) => [String(p._id), p]));
    const ordered = productIds
      .map((pid) => prodMap.get(String(pid)))
      .filter(Boolean)
      .map((p) => {
        const doc = p!;
        return {
          ...doc.toJSON(),
          id: doc.id,
          categoryId: String(doc.categoryId),
          category: (doc as unknown as { category?: { id?: string; _id?: unknown; name: string; slug: string } }).category
            ? {
                id: String((doc as unknown as { category: { id?: string; _id?: unknown } }).category.id || (doc as unknown as { category: { _id?: unknown } }).category._id),
                name: (doc as unknown as { category: { name: string } }).category.name,
                slug: (doc as unknown as { category: { slug: string } }).category.slug,
              }
            : undefined,
        };
      });

    res.json({ success: true, items: ordered });
  })
);

router.post(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { productId } = z.object({ productId: z.string().trim().min(1) }).parse(req.body);
    if (!mongoose.isValidObjectId(productId)) throw new AppError('Invalid product ID.', 400);

    const product = await ProductModel.findOne({ _id: productId, isActive: true }).lean();
    if (!product) throw new AppError('Product not found.', 404);

    await WishlistModel.updateOne(
      { userId: req.user!.id, productId },
      { $setOnInsert: { userId: req.user!.id, productId } },
      { upsert: true }
    );

    res.status(201).json({ success: true });
  })
);

router.delete(
  '/:productId',
  requireAuth,
  asyncHandler(async (req, res) => {
    const productId = String(req.params.productId);
    if (!mongoose.isValidObjectId(productId)) throw new AppError('Invalid product ID.', 400);

    await WishlistModel.deleteMany({ userId: req.user!.id, productId });
    res.json({ success: true });
  })
);

export default router;
