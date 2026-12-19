import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, MessageCircle, ArrowRight, Phone, Mail } from 'lucide-react';
import { LUXURY_EASE } from './MotionPrimitives';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppUrl,
  DEFAULT_WHATSAPP_NUMBER,
  FALLBACK_FURNITURE_IMAGE,
  formatINR,
  onImageErrorFallback,
  resolveAssetUrl,
} from '../lib/format';

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, config } = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedVariantId(
        quickViewProduct.variants.length > 0 ? quickViewProduct.variants[0].id : null
      );
    }
  }, [quickViewProduct]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct, setQuickViewProduct]);

  const activeVariant = quickViewProduct
    ? quickViewProduct.variants.find((v) => v.id === selectedVariantId) || null
    : null;
  const price = quickViewProduct
    ? Number(activeVariant ? activeVariant.price : quickViewProduct.basePrice)
    : 0;
  const imageUrl =
    resolveAssetUrl(activeVariant?.imageUrl) ||
    quickViewProduct?.images[0]?.url ||
    FALLBACK_FURNITURE_IMAGE;
  const primaryPhone = config?.primaryWhatsappNumber || DEFAULT_WHATSAPP_NUMBER;

  const whatsappUrl = quickViewProduct
    ? buildWhatsAppUrl(
        primaryPhone,
        `Hello Splendor Interiors, I am interested in "${quickViewProduct.name}" (${
          activeVariant ? `${activeVariant.colorName} / ${activeVariant.size} - ` : ''
        }SKU: ${activeVariant?.sku || quickViewProduct.sku}, Price: ${formatINR(price)}). Please share more details.`
      )
    : '#';

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[65] bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setQuickViewProduct(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.26, ease: LUXURY_EASE }}
            className="bg-[#FAF7F2] rounded-2xl max-w-3xl w-full max-h-[92dvh] overflow-y-auto shadow-2xl border border-[#E3D9C8] grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
        <div className="aspect-[4/3] sm:aspect-square md:aspect-auto max-h-64 sm:max-h-80 md:max-h-none bg-[#EFE9DF]">
          <img
            src={imageUrl}
            alt={quickViewProduct.name}
            loading="eager"
            decoding="async"
            onError={onImageErrorFallback}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="p-5 sm:p-8 flex flex-col justify-between gap-5 relative">
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            aria-label="Close quick view"
            className="absolute top-3 right-3 sm:top-4 sm:right-4 w-9 h-9 flex items-center justify-center rounded-full bg-white text-[#2C1E16] hover:bg-[#EFE9DF] shadow-xs"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="space-y-3 pr-8">
            <p className="text-xs uppercase tracking-[0.16em] text-[#94743D] font-semibold">
              {quickViewProduct.category?.name || 'Collection'}
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#1F1A17]">
              {quickViewProduct.name}
            </h3>
            <p className="text-2xl font-bold text-[#2C1E16]">{formatINR(price)}</p>
            <p className="text-sm text-[#6E6259] leading-relaxed">
              {quickViewProduct.shortDescription}
            </p>

            <div className="text-xs text-[#4A3528] space-y-1 pt-2 border-t border-[#E3D9C8]">
              <p>
                <span className="font-semibold">Material:</span> {quickViewProduct.material}
              </p>
              <p>
                <span className="font-semibold">Dimensions:</span> {quickViewProduct.dimensions}
              </p>
            </div>

            {quickViewProduct.variants.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6259] mb-2">
                  Available Options
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                        selectedVariantId === v.id
                          ? 'bg-[#2C1E16] text-white border-[#2C1E16]'
                          : 'bg-white text-[#2C1E16] border-[#D8CDBE] hover:border-[#B5945B]'
                      }`}
                    >
                      {v.colorName} · {v.size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2.5">
              <Link
                to={`/product/${quickViewProduct.slug}#enquiry`}
                onClick={() => setQuickViewProduct(null)}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 py-3 px-4 rounded-full bg-[#2C1E16] text-[#FAF7F2] text-sm font-semibold hover:bg-[#B5945B] hover:text-[#1F1A17] transition-colors"
              >
                <Mail className="w-4 h-4" /> Enquire Now
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none min-w-[125px] inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#1E6E43] text-white text-sm font-semibold hover:bg-[#165533] transition-colors"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </a>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <a
                href={`tel:${primaryPhone}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2C1E16] hover:text-[#94743D]"
              >
                <Phone className="w-3.5 h-3.5 text-[#B5945B]" /> Call {primaryPhone}
              </a>
              <Link
                to={`/product/${quickViewProduct.slug}`}
                onClick={() => setQuickViewProduct(null)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94743D] hover:text-[#2C1E16]"
              >
                Full Details <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
