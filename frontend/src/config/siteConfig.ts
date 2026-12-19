/**
 * Centralized SEO & domain configuration for Splendor Interiors.
 *
 * When connecting a custom domain later (for example, https://splendorinteriors.in):
 * 1. Update SITE_URL below (no trailing slash).
 * 2. Update frontend/index.html, frontend/public/robots.txt, and frontend/public/sitemap.xml.
 * 3. If the custom domain serves from the root path "/", also set `base: '/'` in frontend/vite.config.ts.
 */
export const SITE_URL = 'https://vai830bhav.github.io/splendorInteriors';

export const SITE_NAME = 'Splendor Interiors';

export const SITE_ALTERNATE_NAME = 'Splendor Interiors Rajahmundry';

export const SITE_DEFAULT_TITLE =
  'Splendor Interiors | Interior Designers in Rajamahendravaram';

export const SITE_DEFAULT_DESCRIPTION =
  'Discover Splendor Interiors in Rajamahendravaram for stylish home interiors, furniture, modular kitchens, bedroom designs, and personalized interior design solutions.';

export const SITE_DEFAULT_KEYWORDS =
  'Splendor Interiors, interior design Rajamahendravaram, modular kitchens Rajamahendravaram, wardrobes Rajamahendravaram, furniture showroom Rajamahendravaram, Andhra Pradesh interior designers, custom teak furniture, TV units, pooja units, turnkey home interiors';

export const SITE_DEFAULT_OG_IMAGE_PATH = '/images/hero-living.jpg';

export const BUSINESS_INFO = {
  name: 'Splendor Interiors',
  streetAddress: '89-25-31/3, Beside SBI, Sai Nagar, Morampudi',
  city: 'Rajamahendravaram',
  region: 'Andhra Pradesh',
  country: 'IN',
  latitude: 16.9947035,
  longitude: 81.8052578,
  phones: [
    { name: 'Chinni', number: '+91-8341162234', role: 'Design & Sales Lead' },
    { name: 'Sudhakar', number: '+91-9866237360', role: 'Furniture & Custom Orders' },
  ],
  instagramUrl: 'https://www.instagram.com/splendor_interiors_rjy/',
  openingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  opens: '09:30',
  closes: '19:00',
  areaServed: ['Rajamahendravaram', 'East Godavari', 'Kakinada', 'Andhra Pradesh'],
} as const;

export function buildCanonicalUrl(path: string = '/'): string {
  const base = SITE_URL.replace(/\/+$/, '');
  if (!path || path === '/') {
    return `${base}/`;
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath.replace(/\/+$/, '')}`;
}

export function buildAbsoluteAssetUrl(urlOrPath: string | null | undefined): string {
  if (!urlOrPath) {
    return buildCanonicalUrl(SITE_DEFAULT_OG_IMAGE_PATH);
  }
  if (/^https?:\/\//i.test(urlOrPath)) {
    return urlOrPath;
  }
  const baseUrl = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  let relative = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`;
  if (baseUrl && relative.startsWith(`${baseUrl}/`)) {
    relative = relative.slice(baseUrl.length);
  }
  return buildCanonicalUrl(relative);
}
