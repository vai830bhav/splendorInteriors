export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
  _count?: { products: number };
}

export interface ProductImage {
  id: string;
  url: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  colorName: string;
  colorHex: string | null;
  size: string;
  material: string | null;
  finish: string | null;
  price: number | string;
  compareAtPrice: number | string | null;
  stock: number;
  imageUrl: string | null;
  isActive: boolean;
}

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  basePrice: number | string;
  compareAtPrice: number | string | null;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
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
  popularityScore?: number;
  ratingAvg: number | string;
  reviewCount: number;
  stock: number;
  metaTitle?: string | null;
  metaDescription?: string | null;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews?: Review[];
}

export interface HomepageBanner {
  id: string;
  title: string;
  subtitle: string | null;
  ctaText: string | null;
  ctaLink: string | null;
  imageUrl: string;
  placement: 'HERO' | 'PROMO_PRIMARY' | 'PROMO_SECONDARY' | 'INSPIRATION';
  sortOrder: number;
  isActive: boolean;
}

export interface StoreContact {
  name: string;
  phone: string;
  role: string;
}

export interface PublicStoreConfig {
  businessName: string;
  businessAddress: string;
  instagramHandle: string;
  instagramUrl: string;
  primaryWhatsappName: string;
  primaryWhatsappNumber: string;
  contacts: StoreContact[];
  businessHours: Array<{ day: string; hours: string }>;
  announcementText: string;
  heroHeadline: string;
  heroSubtitle: string;
  aboutStory: string;
  testimonials: Array<{ name: string; location: string; project: string; quote: string }>;
}
