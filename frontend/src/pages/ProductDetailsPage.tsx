import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LUXURY_EASE, RevealSection } from '../components/MotionPrimitives';
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Star,
  Truck,
  ZoomIn,
} from 'lucide-react';
import {
  checkPinCodeServiceability,
  getProductDetailsBySlug,
  saveLocalReview,
} from '../lib/catalogService';
import { useStore } from '../context/StoreContext';
import { useSEO } from '../hooks/useSEO';
import { buildAbsoluteAssetUrl, buildCanonicalUrl } from '../config/siteConfig';
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_NUMBER,
  FALLBACK_FURNITURE_IMAGE,
  formatINR,
  onImageErrorFallback,
  resolveAssetUrl,
} from '../lib/format';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';

interface PinCheckState {
  serviceable: boolean;
  zone: string;
  estimatedDays: string;
  deliveryChargeNote: string;
  installationAvailable: boolean;
}

export function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const { config, showToast } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [fbt, setFbt] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

  // Product Enquiry Form State
  const [enqName, setEnqName] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqMessage, setEnqMessage] = useState('');
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState('');

  // PIN Delivery Estimator
  const [pinCode, setPinCode] = useState('');
  const [pinResult, setPinResult] = useState<PinCheckState | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const productSeoJsonLd = product
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          sku: product.sku,
          description: product.description || product.shortDescription,
          category: product.category?.name,
          material: product.material,
          image: product.images.map((img) => buildAbsoluteAssetUrl(img.url)),
          brand: {
            '@type': 'Brand',
            name: 'Splendor Interiors',
          },
          offers: {
            '@type': 'Offer',
            url: buildCanonicalUrl(`/product/${product.slug}`),
            priceCurrency: 'INR',
            price: Number(product.basePrice),
            availability:
              product.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/PreOrder',
            seller: {
              '@type': 'FurnitureStore',
              name: 'Splendor Interiors',
            },
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: buildCanonicalUrl('/') },
            ...(product.category
              ? [
                  {
                    '@type': 'ListItem',
                    position: 2,
                    name: product.category.name,
                    item: buildCanonicalUrl(`/category/${product.category.slug}`),
                  },
                ]
              : []),
            {
              '@type': 'ListItem',
              position: product.category ? 3 : 2,
              name: product.name,
              item: buildCanonicalUrl(`/product/${product.slug}`),
            },
          ],
        },
      ]
    : undefined;

  useSEO({
    title: product
      ? `${product.name} | Splendor Interiors Rajamahendravaram`
      : loading
        ? 'Product Details | Splendor Interiors'
        : 'Product Not Found | Splendor Interiors',
    description: product
      ? `${product.shortDescription} Crafted in ${product.material}. Available at Splendor Interiors, Morampudi, Rajamahendravaram.`
      : undefined,
    keywords: product
      ? `${product.name}, ${product.category?.name || 'furniture'}, ${product.material}, Splendor Interiors Rajamahendravaram, Andhra Pradesh furniture`
      : undefined,
    canonicalPath: product ? `/product/${product.slug}` : slug ? `/product/${slug}` : undefined,
    ogImage: product?.images[0]?.url,
    ogType: product ? 'product' : 'website',
    noIndex: !loading && !product,
    jsonLd: productSeoJsonLd,
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setEnquirySubmitted(false);
    setLastWhatsappUrl('');
    const result = getProductDetailsBySlug(slug);
    if (result) {
      const p = result.product;
      setProduct(p);
      setRelated(result.relatedProducts);
      setFbt(result.frequentlyBoughtTogether);
      setSelectedVariantId(p.variants.length > 0 ? p.variants[0].id : null);
      setActiveImage(0);
      setEnqMessage(
        `I am interested in purchasing "${p.name}". Please share availability, customization options, and showroom details.`
      );
    } else {
      setProduct(null);
    }
    setLoading(false);
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="h-96 rounded-3xl bg-white border border-[#E3D9C8] animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-4xl font-semibold">Product Not Found</h1>
        <p className="text-sm text-[#6E6259]">
          This piece may have been archived or moved to a new collection.
        </p>
        <Link
          to="/products"
          className="inline-block px-6 py-3 rounded-full bg-[#2C1E16] text-white text-sm font-semibold"
        >
          Browse Catalogue
        </Link>
      </div>
    );
  }

  const activeVariant = product.variants.find((v) => v.id === selectedVariantId) || null;
  const price = Number(activeVariant ? activeVariant.price : product.basePrice);
  const compareAt = activeVariant?.compareAtPrice
    ? Number(activeVariant.compareAtPrice)
    : product.compareAtPrice
      ? Number(product.compareAtPrice)
      : null;
  const availableStock = activeVariant ? activeVariant.stock : product.stock;
  const gallery =
    product.images.length > 0
      ? product.images
      : [
          {
            id: 'fallback',
            url: FALLBACK_FURNITURE_IMAGE,
            altText: product.name,
            sortOrder: 0,
            isPrimary: true,
          },
        ];
  const currentImgUrl =
    resolveAssetUrl(activeVariant?.imageUrl) || gallery[activeImage]?.url || gallery[0].url;
  const primaryPhone = config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER;

  const autoFilledProductLabel = activeVariant
    ? `${product.name} (${activeVariant.colorName} · ${activeVariant.size})`
    : product.name;

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingPin(true);
    setPinResult(checkPinCodeServiceability(pinCode));
    setCheckingPin(false);
  };

  const handleProductEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingEnquiry(true);
    const lines = [
      `Hello Splendor Interiors,`,
      `Product Enquiry: ${autoFilledProductLabel} (SKU: ${activeVariant?.sku || product.sku}, Listed Price: ${formatINR(price)})`,
      `Name: ${enqName.trim()}`,
      `Phone: ${enqPhone.trim()}`,
      enqEmail.trim() ? `Email: ${enqEmail.trim()}` : '',
      `Message: ${enqMessage.trim()}`,
    ].filter(Boolean);
    const url = buildWhatsAppUrl(primaryPhone, lines.join('\n'));
    setLastWhatsappUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
    setEnquirySubmitted(true);
    setSubmittingEnquiry(false);
    showToast('Opening WhatsApp with your product enquiry!');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    const createdReview = saveLocalReview(product.id, {
      authorName: reviewName,
      rating: reviewRating,
      title: reviewTitle || undefined,
      comment: reviewComment,
    });
    setProduct((prev) =>
      prev
        ? {
            ...prev,
            reviews: [createdReview, ...(prev.reviews || [])],
            reviewCount: prev.reviewCount + 1,
          }
        : prev
    );
    setReviewTitle('');
    setReviewComment('');
    setSubmittingReview(false);
    showToast('Thank you! Your review has been published.');
  };

  const whatsappInquiryUrl = buildWhatsAppUrl(
    primaryPhone,
    `Hello Splendor Interiors, I am interested in "${autoFilledProductLabel}" (SKU: ${
      activeVariant?.sku || product.sku
    }, Listed Price: ${formatINR(price)}). Please share more details.`
  );

  const scrollToEnquiry = () => {
    document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-10 sm:space-y-16">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#6E6259] flex flex-wrap items-center gap-1.5 sm:gap-2">
        <Link to="/" className="hover:text-[#94743D]">
          Home
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link to={`/category/${product.category.slug}`} className="hover:text-[#94743D]">
              {product.category.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-[#2C1E16] font-medium">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10">
        {/* Image Gallery with Zoom */}
        <div className="lg:col-span-7 space-y-3 sm:space-y-4">
          <div
            className="relative aspect-[4/3] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#EFE9DF] border border-[#E3D9C8] md:cursor-zoom-in"
            onMouseEnter={() => setZoomActive(true)}
            onMouseLeave={() => setZoomActive(false)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomPos({ x, y });
            }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImgUrl}
                src={currentImgUrl}
                alt={product.name}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                onError={onImageErrorFallback}
                initial={{ opacity: 0.45 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.45 }}
                transition={{ duration: 0.28, ease: LUXURY_EASE }}
                style={
                  zoomActive
                    ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`, transform: 'scale(1.65)' }
                    : undefined
                }
                className="w-full h-full object-cover transition-transform duration-200"
              />
            </AnimatePresence>
            <span className="hidden md:inline-flex absolute bottom-4 right-4 px-3 py-1.5 rounded-full bg-white/90 text-[#2C1E16] text-xs font-medium items-center gap-1.5 shadow-sm">
              <ZoomIn className="w-3.5 h-3.5 text-[#B5945B]" /> Hover to zoom
            </span>
          </div>

          {gallery.length > 1 && (
            <div className="flex gap-2.5 sm:gap-3 overflow-x-auto pb-1 -mx-1 px-1">
              {gallery.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-20 h-16 sm:w-24 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImage === idx
                      ? 'border-[#B5945B] shadow-md'
                      : 'border-[#E3D9C8] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.altText || product.name}
                    loading="lazy"
                    decoding="async"
                    onError={onImageErrorFallback}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Contact Options */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-[0.18em] text-[#94743D] font-semibold">
                {product.category?.name} · SKU {activeVariant?.sku || product.sku}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#1F1A17] leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1">
              <div className="flex items-center gap-1 text-sm">
                <Star
                  className={`w-4 h-4 ${
                    product.reviewCount > 0 ? 'text-[#B5945B] fill-[#B5945B]' : 'text-[#C8BCB0]'
                  }`}
                />
                <span className="font-semibold">
                  {product.reviewCount > 0 ? Number(product.ratingAvg).toFixed(1) : 'New'}
                </span>
                <span className="text-[#6E6259]">({product.reviewCount} reviews)</span>
              </div>
              <span className="hidden min-[380px]:inline text-[#D8CDBE]">|</span>
              <span
                className={`text-xs font-semibold ${
                  availableStock > 0 ? 'text-[#1E6E43]' : 'text-amber-700'
                }`}
              >
                {availableStock > 0
                  ? `Showroom Available (${availableStock} ready)`
                  : 'Made to Order'}
              </span>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E3D9C8] p-4 sm:p-5 space-y-1">
            <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-[#2C1E16]">{formatINR(price)}</span>
              {compareAt && compareAt > price && (
                <span className="text-sm text-[#8E8278] line-through">{formatINR(compareAt)}</span>
              )}
            </div>
            <p className="text-xs text-[#6E6259]">
              Showroom price in INR · Contact our Rajamahendravaram team for custom sizing or bulk
              interior quotes
            </p>
          </div>

          <p className="text-sm text-[#4A3528] leading-relaxed">{product.description}</p>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6259]">
                Available Options (Color / Size / Finish)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                      selectedVariantId === v.id
                        ? 'bg-[#2C1E16] text-white border-[#2C1E16] shadow-md'
                        : 'bg-white text-[#2C1E16] border-[#D8CDBE] hover:border-[#B5945B]'
                    }`}
                  >
                    {v.colorHex && (
                      <span
                        className="w-5 h-5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: v.colorHex }}
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{v.colorName}</p>
                      <p
                        className={`text-[11px] truncate ${
                          selectedVariantId === v.id ? 'text-[#E3D9C8]' : 'text-[#6E6259]'
                        }`}
                      >
                        {v.size} {v.finish ? `· ${v.finish}` : ''} · {formatINR(v.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contact for Purchase Actions */}
          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={scrollToEnquiry}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#2C1E16] text-white text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors"
            >
              <Mail className="w-4 h-4" /> Contact for Purchase / Enquire Now
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#1E6E43] text-white text-sm font-semibold hover:bg-[#165533] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp Us
              </a>
              <a
                href={`tel:${primaryPhone}`}
                className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#B5945B] text-[#1F1A17] text-sm font-semibold hover:bg-[#C7A76E] transition-colors"
              >
                <Phone className="w-4 h-4" /> Call Now ({primaryPhone})
              </a>
            </div>
          </div>

          {/* PIN Code Delivery Estimator */}
          <div className="bg-white rounded-2xl border border-[#E3D9C8] p-5 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2C1E16] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#B5945B]" /> Check Delivery &amp; Installation
            </p>
            <form onSubmit={handlePinCheck} className="flex flex-col min-[360px]:flex-row gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN (e.g. 533105)"
                className="flex-1 min-w-0 px-4 py-2.5 min-h-[44px] rounded-full bg-[#FAF7F2] border border-[#D8CDBE] text-sm focus:outline-none focus:border-[#B5945B]"
              />
              <button
                type="submit"
                disabled={checkingPin}
                className="px-5 py-2.5 min-h-[44px] rounded-full bg-[#2C1E16] text-white text-xs font-semibold shrink-0"
              >
                {checkingPin ? 'Checking...' : 'Check'}
              </button>
            </form>

            {pinResult && (
              <div
                className={`text-xs p-3 rounded-xl border ${
                  pinResult.serviceable
                    ? 'bg-[#F4FAF6] border-[#BBE0C8] text-[#1D5B37]'
                    : 'bg-[#FDF4F3] border-[#E8C0BC] text-[#8E2B22]'
                }`}
              >
                {pinResult.serviceable ? (
                  <div className="space-y-1">
                    <p className="font-semibold flex items-center gap-1.5">
                      <Truck className="w-4 h-4" /> Estimated Delivery: {pinResult.estimatedDays}
                    </p>
                    <p>{pinResult.deliveryChargeNote}</p>
                    <p>
                      Assembly:{' '}
                      {pinResult.installationAvailable
                        ? 'Included by our Rajamahendravaram team'
                        : 'Guided setup'}
                    </p>
                  </div>
                ) : (
                  <p>{pinResult.deliveryChargeNote}</p>
                )}
              </div>
            )}
          </div>

          {/* Specifications Table */}
          <div className="bg-white rounded-2xl border border-[#E3D9C8] p-5 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#1F1A17]">
              Product Specifications
            </h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              <div>
                <dt className="text-[#6E6259]">Material</dt>
                <dd className="font-semibold text-[#1F1A17]">{product.material}</dd>
              </div>
              <div>
                <dt className="text-[#6E6259]">Dimensions</dt>
                <dd className="font-semibold text-[#1F1A17]">{product.dimensions}</dd>
              </div>
              {product.finish && (
                <div>
                  <dt className="text-[#6E6259]">Finish</dt>
                  <dd className="font-semibold text-[#1F1A17]">{product.finish}</dd>
                </div>
              )}
              {product.warranty && (
                <div>
                  <dt className="text-[#6E6259]">Warranty</dt>
                  <dd className="font-semibold text-[#1F1A17]">{product.warranty}</dd>
                </div>
              )}
              <div>
                <dt className="text-[#6E6259]">Estimated Dispatch</dt>
                <dd className="font-semibold text-[#1F1A17]">
                  {product.deliveryDays || '4 - 7 business days'}
                </dd>
              </div>
              <div>
                <dt className="text-[#6E6259]">Quality Assurance</dt>
                <dd className="font-semibold text-[#1F1A17] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B5945B]" /> Multi-Point Inspected
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Product Enquiry Form Section */}
      <section
        id="enquiry"
        className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3D9C8] p-5 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start"
      >
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[#94743D] font-semibold">
            Direct Showroom Desk
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1A17]">
            Enquire About This Piece
          </h2>
          <p className="text-sm text-[#4A3528] leading-relaxed">
            Submit your contact details to confirm showroom stock, customize fabric or wood finish,
            or arrange purchase and home delivery with our Rajamahendravaram team.
          </p>
          <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E3D9C8] space-y-2 text-xs">
            <p className="font-semibold text-[#1F1A17]">Prefer speaking directly?</p>
            {(config?.contacts || []).map((c) => (
              <div key={c.phone} className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[#6E6259] min-w-0">
                  {c.name} ({c.role})
                </span>
                <a href={`tel:${c.phone}`} className="font-semibold text-[#94743D] hover:underline shrink-0">
                  {c.phone}
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          {enquirySubmitted ? (
            <div className="p-8 rounded-2xl bg-[#F4FAF6] border border-[#BBE0C8] text-[#1D5B37] space-y-3">
              <div className="flex items-center gap-2 font-display text-2xl font-semibold">
                <CheckCircle2 className="w-6 h-6" /> Ready on WhatsApp
              </div>
              <p className="text-sm">
                Your enquiry for <strong>{autoFilledProductLabel}</strong> has been prepared for
                WhatsApp. If the WhatsApp window did not open automatically, click below.
              </p>
              <div className="flex flex-wrap gap-3">
                {lastWhatsappUrl && (
                  <a
                    href={lastWhatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#1B5E38] text-white text-xs font-semibold hover:bg-[#14472A] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Open WhatsApp Enquiry
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setEnquirySubmitted(false)}
                  className="px-5 py-2 rounded-full bg-[#2C1E16] text-white text-xs font-semibold"
                >
                  Send Another Enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleProductEnquiry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A3528] mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={enqName}
                    onChange={(e) => setEnqName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A3528] mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={enqPhone}
                    onChange={(e) => setEnqPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#4A3528] mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={enqEmail}
                    onChange={(e) => setEnqEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A3528] mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={autoFilledProductLabel}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#EFE9DF] border border-[#D8CDBE] text-sm font-medium text-[#2C1E16]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A3528] mb-1">Message *</label>
                <textarea
                  required
                  rows={3}
                  value={enqMessage}
                  onChange={(e) => setEnqMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submittingEnquiry}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[44px] rounded-full bg-[#2C1E16] text-white text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {submittingEnquiry ? 'Submitting Enquiry...' : 'Submit Product Enquiry'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Frequently Paired Together */}
      {fbt.length > 0 && (
        <section className="bg-white rounded-2xl sm:rounded-3xl border border-[#E3D9C8] p-5 sm:p-8 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#94743D] font-semibold">
              Complete the Room
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1F1A17]">
              Complementary Designs
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {fbt.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-3xl font-semibold text-[#1F1A17]">
            Customer Reviews ({product.reviews?.length || 0})
          </h2>

          {!product.reviews || product.reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E3D9C8] p-8 text-sm text-[#6E6259]">
              No customer reviews have been submitted for this piece yet. Be the first homeowner to
              share your experience!
            </div>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-2xl border border-[#E3D9C8] p-5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[#1F1A17]">{rev.authorName}</span>
                    <span className="text-xs text-[#6E6259]">
                      {new Date(rev.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < rev.rating ? 'text-[#B5945B] fill-[#B5945B]' : 'text-[#D8CDBE]'
                        }`}
                      />
                    ))}
                    {rev.title && (
                      <span className="ml-2 text-xs font-semibold text-[#2C1E16]">{rev.title}</span>
                    )}
                  </div>
                  <p className="text-sm text-[#4A3528]">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmitReview}
            className="bg-white rounded-2xl border border-[#E3D9C8] p-6 space-y-4"
          >
            <h3 className="font-display text-2xl font-semibold text-[#1F1A17]">Write a Review</h3>
            <div>
              <label className="block text-xs font-semibold text-[#6E6259] mb-1">Your Name</label>
              <input
                type="text"
                required
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E6259] mb-1">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1.5"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= reviewRating ? 'text-[#B5945B] fill-[#B5945B]' : 'text-[#D8CDBE]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E6259] mb-1">
                Headline (Optional)
              </label>
              <input
                type="text"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder="e.g., Solid build and warm finish"
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#6E6259] mb-1">Your Review</label>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share how this furniture fits your space..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#D8CDBE] text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-3 rounded-full bg-[#2C1E16] text-white text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors disabled:opacity-50"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display text-3xl font-semibold text-[#1F1A17]">Related Designs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
