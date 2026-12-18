import { Link } from 'react-router-dom';
import { Eye, Heart, MessageCircle, Star } from 'lucide-react';
import type { Product } from '../types';
import { buildWhatsAppUrl, formatINR, onImageErrorFallback } from '../lib/format';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { config, toggleWishlist, wishlistIds, setQuickViewProduct } = useStore();
  const isWishlisted = wishlistIds.includes(product.id);

  const primaryImg = product.images[0]?.url || '/images/hero-living.jpg';
  const secondaryImg = product.images[1]?.url || primaryImg;

  const price = Number(product.basePrice);
  const compareAt = product.compareAtPrice ? Number(product.compareAtPrice) : null;
  const discountPct =
    compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  const whatsappUrl = buildWhatsAppUrl(
    config?.primaryWhatsappNumber || '8341162234',
    `Hello Splendor Interiors! I would like to enquire about "${product.name}" (Listed Price: ${formatINR(price)}).`
  );

  return (
    <article className="group bg-white rounded-2xl border border-[#E8DFD1] overflow-hidden hover:shadow-xl hover:border-[#B5945B]/50 transition-all duration-300 flex flex-col">
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-[#EFE9DF] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImg}
            alt={product.name}
            loading="lazy"
            onError={onImageErrorFallback}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {secondaryImg !== primaryImg && (
            <img
              src={secondaryImg}
              alt={`${product.name} alternate view`}
              loading="lazy"
              onError={onImageErrorFallback}
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {discountPct > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#2C1E16] text-[#B5945B] text-[11px] font-semibold">
              {discountPct}% OFF
            </span>
          )}
          {product.isCustomizable && (
            <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[#2C1E16] text-[11px] font-medium border border-[#E3D9C8]">
              Customizable
            </span>
          )}
        </div>

        {/* Wishlist & Quick View Buttons */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => void toggleWishlist(product)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-colors ${
              isWishlisted
                ? 'bg-[#B5945B] text-white'
                : 'bg-white/90 text-[#2C1E16] hover:bg-[#2C1E16] hover:text-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label="Quick view product"
            className="w-9 h-9 rounded-full bg-white/90 text-[#2C1E16] hover:bg-[#2C1E16] hover:text-white flex items-center justify-center shadow-md transition-colors"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {product.category && (
            <Link
              to={`/category/${product.category.slug}`}
              className="text-[11px] uppercase tracking-[0.14em] text-[#94743D] font-semibold hover:underline"
            >
              {product.category.name}
            </Link>
          )}
          <Link to={`/product/${product.slug}`} className="block">
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1F1A17] leading-snug group-hover:text-[#94743D] transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-[#6E6259] line-clamp-1">{product.material}</p>
        </div>

        <div className="space-y-3 pt-1">
          {/* Rating Display */}
          <div className="flex items-center gap-1.5 text-xs text-[#6E6259]">
            <Star
              className={`w-3.5 h-3.5 ${
                product.reviewCount > 0 ? 'text-[#B5945B] fill-[#B5945B]' : 'text-[#C8BCB0]'
              }`}
            />
            {product.reviewCount > 0 ? (
              <span className="font-medium text-[#2C1E16]">
                {Number(product.ratingAvg).toFixed(1)}{' '}
                <span className="text-[#6E6259] font-normal">({product.reviewCount} reviews)</span>
              </span>
            ) : (
              <span>No reviews yet (0)</span>
            )}
          </div>

          {/* Price + Enquiry Actions */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F2ECE2]">
            <div>
              <span className="text-lg font-bold text-[#2C1E16]">{formatINR(price)}</span>
              {compareAt && compareAt > price && (
                <span className="ml-2 text-xs text-[#8E8278] line-through">
                  {formatINR(compareAt)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`WhatsApp enquiry for ${product.name}`}
                className="p-2 rounded-full bg-[#1E6E43] text-white hover:bg-[#165533] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </a>
              <Link
                to={`/product/${product.slug}#enquiry`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2C1E16] text-[#FAF7F2] text-xs font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors"
              >
                Enquire Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
