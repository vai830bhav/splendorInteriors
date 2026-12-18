import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { CustomerInquiryModel, ProductModel } from '../models/index.js';
import { asyncHandler } from '../utils/errors.js';
import { inquiryLimiter } from '../middleware/rateLimit.js';

const router = Router();

const inquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, 'Valid phone number required'),
  email: z.string().trim().email().max(191).optional().or(z.literal('')),
  subject: z.string().trim().min(2).max(200).optional().or(z.literal('')),
  message: z.string().trim().min(5).max(3000),
  inquiryType: z.enum(['GENERAL', 'CUSTOM_ORDER', 'INTERIOR_DESIGN', 'PRODUCT']).default('GENERAL'),
  productId: z.string().trim().optional(),
  productName: z.string().trim().max(200).optional().or(z.literal('')),
});

router.post(
  '/',
  inquiryLimiter,
  asyncHandler(async (req, res) => {
    const data = inquirySchema.parse(req.body);
    const validProductId =
      data.productId && mongoose.isValidObjectId(data.productId)
        ? new mongoose.Types.ObjectId(data.productId)
        : null;

    let resolvedProductName = data.productName?.trim() || null;
    if (!resolvedProductName && validProductId) {
      const prod = await ProductModel.findById(validProductId).select('name').lean();
      if (prod) resolvedProductName = prod.name;
    }

    const resolvedSubject =
      data.subject && data.subject.trim().length > 0
        ? data.subject.trim()
        : resolvedProductName
          ? `Product Enquiry: ${resolvedProductName}`
          : 'General Showroom Enquiry';

    const inquiry = await CustomerInquiryModel.create({
      name: data.name,
      phone: data.phone,
      email: data.email ? data.email.toLowerCase() : null,
      subject: resolvedSubject,
      message: data.message,
      inquiryType: resolvedProductName && data.inquiryType === 'GENERAL' ? 'PRODUCT' : data.inquiryType,
      productId: validProductId,
      productName: resolvedProductName,
      status: 'New',
    });

    res.status(201).json({
      success: true,
      inquiryId: inquiry.id,
      message:
        'Thank you! Your enquiry has been received. Our Splendor Interiors team in Rajamahendravaram will reach out shortly.',
    });
  })
);

export default router;
