import { buildStaticCategories, STATIC_CATEGORIES, STATIC_PRODUCTS } from '../data/catalog';
import { resolveAssetUrl } from './format';
import type { Category, Product, Review } from '../types';

export interface ProductQueryParams {
  search?: string;
  category?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  sort?: string;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  page?: number;
  limit?: number;
}

export interface PinCheckResult {
  serviceable: boolean;
  pinCode: string;
  zone: 'LOCAL_RAJAMAHENDRAVARAM' | 'ANDHRA_TELANGANA' | 'PAN_INDIA' | 'INVALID';
  estimatedDays: string;
  deliveryChargeNote: string;
  installationAvailable: boolean;
}

export function getCategoriesWithCounts(): Category[] {
  return buildStaticCategories();
}

export function getCategoryBySlug(slug: string): Category | null {
  const normalized = slug.trim().toLowerCase();
  const categories = buildStaticCategories();
  const direct = categories.find((c) => c.slug === normalized);
  if (direct) return direct;

  const legacyMatch = STATIC_CATEGORIES.find((c) => c.legacySlugs?.includes(normalized));
  if (legacyMatch) {
    return categories.find((c) => c.slug === legacyMatch.slug) || null;
  }

  // Allow browsing any product category slug referenced in existing showcase pieces
  const productCat = STATIC_PRODUCTS.find((p) => p.category?.slug === normalized)?.category;
  if (productCat) {
    const count = STATIC_PRODUCTS.filter((p) => p.category?.slug === normalized).length;
    return {
      id: productCat.id,
      name: productCat.name,
      slug: productCat.slug,
      description: `Curated ${productCat.name} designs crafted by Splendor Interiors in Rajamahendravaram.`,
      imageUrl: resolveAssetUrl('/images/hero-living.jpg'),
      displayOrder: 99,
      isActive: true,
      _count: { products: count },
    };
  }

  return null;
}

export function queryProducts(params: ProductQueryParams = {}) {
  let list = [...STATIC_PRODUCTS];

  if (params.category) {
    const targetSlug =
      params.category === 'modular-kitchen' ? 'modular-kitchens' : params.category.trim().toLowerCase();
    list = list.filter((p) => p.category?.slug === targetSlug);
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        (p.category?.name.toLowerCase().includes(q) ?? false)
    );
  }

  const minPrice = params.minPrice !== undefined && params.minPrice !== '' ? Number(params.minPrice) : NaN;
  const maxPrice = params.maxPrice !== undefined && params.maxPrice !== '' ? Number(params.maxPrice) : NaN;

  if (Number.isFinite(minPrice)) {
    list = list.filter((p) => Number(p.basePrice) >= minPrice);
  }
  if (Number.isFinite(maxPrice)) {
    list = list.filter((p) => Number(p.basePrice) <= maxPrice);
  }

  if (params.featured) list = list.filter((p) => p.isFeatured);
  if (params.bestSeller) list = list.filter((p) => p.isBestSeller);
  if (params.newArrival) list = list.filter((p) => p.isNewArrival);

  const sort = params.sort || 'popular';
  if (sort === 'price_asc') {
    list.sort((a, b) => Number(a.basePrice) - Number(b.basePrice));
  } else if (sort === 'price_desc') {
    list.sort((a, b) => Number(b.basePrice) - Number(a.basePrice));
  } else if (sort === 'newest') {
    list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
  } else if (sort === 'rating') {
    list.sort((a, b) => Number(b.ratingAvg) - Number(a.ratingAvg) || b.reviewCount - a.reviewCount);
  } else {
    list.sort((a, b) => (b.popularityScore ?? 0) - (a.popularityScore ?? 0));
  }

  const page = Math.max(1, params.page || 1);
  const limit = Math.min(48, Math.max(1, params.limit || 12));
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const sliced = list.slice((page - 1) * limit, page * limit);

  return {
    products: sliced,
    pagination: { page, limit, total, totalPages },
  };
}

const REVIEWS_STORAGE_PREFIX = 'splendor_product_reviews_';

export function getLocalReviews(productId: string): Review[] {
  try {
    const raw = localStorage.getItem(`${REVIEWS_STORAGE_PREFIX}${productId}`);
    const parsed = raw ? (JSON.parse(raw) as Review[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalReview(
  productId: string,
  reviewInput: { authorName: string; rating: number; title?: string; comment: string }
): Review {
  const newReview: Review = {
    id: `rev-${Date.now()}`,
    authorName: reviewInput.authorName.trim(),
    rating: reviewInput.rating,
    title: reviewInput.title?.trim() || null,
    comment: reviewInput.comment.trim(),
    isVerifiedPurchase: false,
    createdAt: new Date().toISOString(),
  };
  const existing = getLocalReviews(productId);
  try {
    localStorage.setItem(`${REVIEWS_STORAGE_PREFIX}${productId}`, JSON.stringify([newReview, ...existing]));
  } catch {
    // ignore storage errors
  }
  return newReview;
}

export function getProductDetailsBySlug(slug: string): {
  product: Product;
  relatedProducts: Product[];
  frequentlyBoughtTogether: Product[];
} | null {
  const found = STATIC_PRODUCTS.find((p) => p.slug === slug);
  if (!found) return null;

  const localReviews = getLocalReviews(found.id);
  const reviewCount = localReviews.length;
  const ratingAvg =
    reviewCount > 0
      ? Number(
          (
            localReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          ).toFixed(2)
        )
      : 0;

  const product: Product = {
    ...found,
    reviews: localReviews,
    reviewCount,
    ratingAvg,
  };

  const relatedProducts = STATIC_PRODUCTS.filter(
    (p) => p.categoryId === found.categoryId && p.id !== found.id
  )
    .sort((a, b) => (b.popularityScore ?? 0) - (a.popularityScore ?? 0))
    .slice(0, 4);

  const frequentlyBoughtTogether = STATIC_PRODUCTS.filter(
    (p) => p.categoryId !== found.categoryId && p.id !== found.id
  )
    .sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || (b.popularityScore ?? 0) - (a.popularityScore ?? 0))
    .slice(0, 3);

  return { product, relatedProducts, frequentlyBoughtTogether };
}

export function checkPinCodeServiceability(pinCodeRaw: string): PinCheckResult {
  const pinCode = pinCodeRaw.trim();
  if (!/^[1-9][0-9]{5}$/.test(pinCode)) {
    return {
      serviceable: false,
      pinCode,
      zone: 'INVALID',
      estimatedDays: '',
      deliveryChargeNote: 'Please enter a valid 6-digit Indian PIN code.',
      installationAvailable: false,
    };
  }

  if (pinCode.startsWith('533')) {
    return {
      serviceable: true,
      pinCode,
      zone: 'LOCAL_RAJAMAHENDRAVARAM',
      estimatedDays: '2 - 4 business days',
      deliveryChargeNote:
        'Priority white-glove local delivery & complimentary carpentry assembly in Rajamahendravaram region.',
      installationAvailable: true,
    };
  }

  const prefix2 = Number(pinCode.slice(0, 2));
  if (prefix2 >= 50 && prefix2 <= 53) {
    return {
      serviceable: true,
      pinCode,
      zone: 'ANDHRA_TELANGANA',
      estimatedDays: '4 - 7 business days',
      deliveryChargeNote: 'Regional insured furniture transport across Andhra Pradesh & Telangana.',
      installationAvailable: true,
    };
  }

  return {
    serviceable: true,
    pinCode,
    zone: 'PAN_INDIA',
    estimatedDays: '7 - 12 business days',
    deliveryChargeNote: 'Insured pan-India surface transport with protective crating.',
    installationAvailable: false,
  };
}
