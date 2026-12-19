export function formatINR(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function resolveAssetUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  if (url.startsWith(normalizedBase)) return url;
  return `${normalizedBase}${url.replace(/^\/+/, '')}`;
}

export const UPDATED_LOGO_URL = resolveAssetUrl('/images/Logo.jpeg');

export const INSTAGRAM_HANDLE = 'splendor_interiors_rjy';

export const INSTAGRAM_URL = 'https://www.instagram.com/splendor_interiors_rjy/';

export const SHOP_MAPS_URL =
  'https://maps.google.com/maps?q=16.9947035%2C81.8052578&z=17&hl=en';

export const SHOP_MAPS_EMBED_URL =
  'https://maps.google.com/maps?q=16.9947035,81.8052578&z=17&hl=en&output=embed';

export const DEFAULT_WHATSAPP_NUMBER = '8341162234';

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Splendor Interiors, I am interested in your interior design product/service. Please share more details.';

export function normalizeIndianWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || `91${DEFAULT_WHATSAPP_NUMBER}`;
}

export function buildWhatsAppUrl(
  phoneNumber: string = DEFAULT_WHATSAPP_NUMBER,
  message: string = DEFAULT_WHATSAPP_MESSAGE
): string {
  const normalized = normalizeIndianWhatsAppNumber(phoneNumber);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export const FALLBACK_FURNITURE_IMAGE = resolveAssetUrl('/images/hero-living.jpg');

export function onImageErrorFallback(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = FALLBACK_FURNITURE_IMAGE;
}
