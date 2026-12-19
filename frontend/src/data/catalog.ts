import categoriesJson from './categories.json';
import productsJson from './products.json';
import { resolveAssetUrl } from '../lib/format';
import type { Category, Product } from '../types';

export interface StaticCategorySeed {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  legacySlugs?: string[];
}

interface RawProductSeed {
  name: string;
  slug: string;
  sku: string;
  categorySlug: string;
  categoryDisplayName?: string;
  shortDescription: string;
  description: string;
  basePrice: number;
  compareAtPrice: number | null;
  material: string;
  dimensions: string;
  finish: string | null;
  warranty: string | null;
  deliveryDays: string | null;
  isCustomizable: boolean;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  popularityScore: number;
  stock: number;
  images: string[];
  variants: Array<{
    sku: string;
    colorName: string;
    colorHex: string;
    size: string;
    finish: string;
    price: number;
    stock: number;
  }>;
}

export const STATIC_CATEGORIES: StaticCategorySeed[] = categoriesJson as StaticCategorySeed[];

const RAW_PRODUCTS: RawProductSeed[] = productsJson as RawProductSeed[];

const CATEGORY_BY_SLUG = new Map(STATIC_CATEGORIES.map((c) => [c.slug, c]));

export const STATIC_PRODUCTS: Product[] = RAW_PRODUCTS.map((item, idx) => {
  const prodId = `prod-${idx + 1}`;
  const matchedCat = CATEGORY_BY_SLUG.get(item.categorySlug);

  return {
    id: prodId,
    name: item.name,
    slug: item.slug,
    sku: item.sku,
    shortDescription: item.shortDescription,
    description: item.description,
    basePrice: item.basePrice,
    compareAtPrice: item.compareAtPrice,
    categoryId: matchedCat?.id || `cat-${item.categorySlug}`,
    category: matchedCat
      ? { id: matchedCat.id, name: matchedCat.name, slug: matchedCat.slug }
      : {
          id: `cat-${item.categorySlug}`,
          name: item.categoryDisplayName || item.categorySlug,
          slug: item.categorySlug,
        },
    material: item.material,
    dimensions: item.dimensions,
    finish: item.finish,
    warranty: item.warranty,
    deliveryDays: item.deliveryDays,
    isCustomizable: item.isCustomizable,
    isFeatured: item.isFeatured,
    isBestSeller: item.isBestSeller,
    isNewArrival: item.isNewArrival,
    isDemo: true,
    isActive: true,
    popularityScore: item.popularityScore,
    ratingAvg: 0,
    reviewCount: 0,
    stock: item.stock,
    metaTitle: `${item.name} | Splendor Interiors Rajamahendravaram`,
    metaDescription: item.shortDescription,
    images: item.images.map((url, imgIdx) => ({
      id: `${prodId}-img-${imgIdx + 1}`,
      url: resolveAssetUrl(url),
      altText: item.name,
      sortOrder: imgIdx,
      isPrimary: imgIdx === 0,
    })),
    variants: item.variants.map((v, vIdx) => ({
      id: `${prodId}-var-${vIdx + 1}`,
      productId: prodId,
      sku: v.sku,
      colorName: v.colorName,
      colorHex: v.colorHex,
      size: v.size,
      material: null,
      finish: v.finish,
      price: v.price,
      compareAtPrice: null,
      stock: v.stock,
      imageUrl: null,
      isActive: true,
    })),
    reviews: [],
  };
});

export function buildStaticCategories(): Category[] {
  return STATIC_CATEGORIES.map((cat) => {
    const productCount = STATIC_PRODUCTS.filter((p) => p.category?.slug === cat.slug).length;
    return {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: resolveAssetUrl(cat.imageUrl),
      displayOrder: cat.displayOrder,
      isActive: true,
      _count: { products: productCount },
    };
  });
}
