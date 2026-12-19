import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import {
  CategoryModel,
  CouponModel,
  HomepageBannerModel,
  ProductModel,
  StoreSettingModel,
  UserModel,
} from './models/index.js';
import { DEFAULT_STORE_SETTINGS } from './services/settings.service.js';
import { CANONICAL_CATEGORIES, CANONICAL_CATEGORY_SLUGS } from './config/catalogCategories.js';

const CATEGORIES = CANONICAL_CATEGORIES;

const PRODUCTS = [
  {
    name: 'Godavari Curve 3-Seater Boucle Sofa',
    slug: 'godavari-curve-3-seater-boucle-sofa',
    sku: 'SI-SOF-001',
    categorySlug: 'sofas-seating',
    shortDescription:
      'Sculpted 3-seater living room sofa upholstered in warm ivory boucle on a seasoned teak base.',
    description:
      'Designed as a serene centerpiece for modern Indian living rooms, the Godavari Curve 3-Seater pairs high-resilience pocket-spring cushioning with kiln-dried teak framing. Stain-resistant performance fabric makes it effortless for everyday family living.',
    basePrice: 54900,
    compareAtPrice: null,
    material: 'Kiln-Dried Teak & Performance Boucle',
    dimensions: '215 cm (W) x 92 cm (D) x 78 cm (H)',
    finish: 'Natural Walnut Base',
    warranty: '5 Years Structural Warranty',
    deliveryDays: '5 - 7 business days',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    popularityScore: 98,
    stock: 8,
    images: [
      '/images/hero-living.jpg',
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-SOF-001-IVR-3S', colorName: 'Warm Ivory', colorHex: '#F3EDE2', size: '3-Seater', finish: 'Natural Walnut', price: 54900, stock: 5 },
      { sku: 'SI-SOF-001-TAU-3S', colorName: 'Sandstone Taupe', colorHex: '#C7B8A5', size: '3-Seater', finish: 'Natural Walnut', price: 54900, stock: 4 },
      { sku: 'SI-SOF-001-IVR-L', colorName: 'Warm Ivory', colorHex: '#F3EDE2', size: 'L-Shape Sectional', finish: 'Dark Espresso', price: 78500, stock: 3 },
    ],
  },
  {
    name: 'Morampudi Heritage L-Shape Sectional Sofa',
    slug: 'morampudi-heritage-l-shape-sectional-sofa',
    sku: 'SI-SOF-002',
    categorySlug: 'sofas-seating',
    shortDescription:
      'Spacious modular L-shape corner sofa with deep lounger chaise and solid wood legs.',
    description:
      'Built for generous family seating, this L-shape sectional combines deep feather-blend backrests with durable woven chenille upholstery and solid teak plinth support.',
    basePrice: 74500,
    compareAtPrice: null,
    material: 'Solid Teak Frame & Woven Chenille',
    dimensions: '275 cm (W) x 165 cm (D) x 82 cm (H)',
    finish: 'Matte Espresso Teak',
    warranty: '5 Years Structural Warranty',
    deliveryDays: '6 - 9 business days',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 90,
    stock: 5,
    images: [
      'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=900&q=80',
      '/images/hero-living.jpg',
    ],
    variants: [
      { sku: 'SI-SOF-002-OAT-R', colorName: 'Oatmeal Linen', colorHex: '#DDD3C2', size: 'Right Chaise', finish: 'Espresso Teak', price: 74500, stock: 3 },
      { sku: 'SI-SOF-002-COF-L', colorName: 'Roasted Coffee', colorHex: '#4E3629', size: 'Left Chaise', finish: 'Espresso Teak', price: 74500, stock: 2 },
    ],
  },
  {
    name: 'Aurelia Wingback Accent Lounge Chair',
    slug: 'aurelia-wingback-accent-lounge-chair',
    sku: 'SI-SOF-003',
    categorySlug: 'sofas-seating',
    shortDescription: 'Tailored reading armchair with brass ferrules and sculpted walnut armrests.',
    description:
      'An understated accent chair suited to bedroom corners, reading nooks, and formal living rooms. Crafted with solid hardwood legs and brushed brass tips.',
    basePrice: 22900,
    compareAtPrice: null,
    material: 'Solid Ash Wood & Velvet Linen',
    dimensions: '76 cm (W) x 82 cm (D) x 94 cm (H)',
    finish: 'Warm Honey Walnut',
    warranty: '3 Years Warranty',
    deliveryDays: '4 - 6 business days',
    isCustomizable: true,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    popularityScore: 86,
    stock: 12,
    images: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-SOF-003-BEG', colorName: 'Champagne Beige', colorHex: '#DFD2BE', size: 'Standard', finish: 'Honey Walnut', price: 22900, stock: 7 },
      { sku: 'SI-SOF-003-OLV', colorName: 'Muted Sage', colorHex: '#7A836E', size: 'Standard', finish: 'Dark Walnut', price: 23900, stock: 5 },
    ],
  },
  {
    name: 'Veda King Upholstered Storage Bed',
    slug: 'veda-king-upholstered-storage-bed',
    sku: 'SI-BED-001',
    categorySlug: 'beds-bedroom-furniture',
    shortDescription:
      'Solid teak frame king bed with cushioned linen headboard and hydraulic under-bed storage.',
    description:
      'Crafted for calm bedrooms, the Veda King Bed features a vertical channel-tufted headboard, heavy-duty hydraulic lift storage for seasonal bedding, and squeak-free hardwood joinery.',
    basePrice: 62500,
    compareAtPrice: null,
    material: 'Seasoned Teak & Linen Upholstery',
    dimensions: '198 cm (W) x 216 cm (L) x 114 cm (H)',
    finish: 'Matte Teak & Cream Linen',
    warranty: '5 Years Frame & Hydraulic Warranty',
    deliveryDays: '5 - 7 business days',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    popularityScore: 95,
    stock: 6,
    images: [
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-BED-001-K-CRM', colorName: 'Cream Linen', colorHex: '#EAE2D3', size: 'King (72x78 in)', finish: 'Natural Teak', price: 62500, stock: 4 },
      { sku: 'SI-BED-001-Q-CRM', colorName: 'Cream Linen', colorHex: '#EAE2D3', size: 'Queen (60x78 in)', finish: 'Natural Teak', price: 54500, stock: 4 },
      { sku: 'SI-BED-001-K-MOC', colorName: 'Mocha Suede', colorHex: '#8C705B', size: 'King (72x78 in)', finish: 'Dark Walnut', price: 64500, stock: 2 },
    ],
  },
  {
    name: 'Kora Fluted Teak Bedside Table (Pair Option)',
    slug: 'kora-fluted-teak-bedside-table',
    sku: 'SI-BED-002',
    categorySlug: 'beds-bedroom-furniture',
    shortDescription: 'Two-drawer fluted solid teak nightstand with brushed brass pulls.',
    description:
      'Compact yet spacious bedside storage featuring soft-close drawer channels, subtle fluted drawer fronts, and satin brass hardware.',
    basePrice: 14500,
    compareAtPrice: null,
    material: 'Solid Teak Wood & Brass Hardware',
    dimensions: '52 cm (W) x 42 cm (D) x 56 cm (H)',
    finish: 'Warm Teak Satin',
    warranty: '3 Years Warranty',
    deliveryDays: '3 - 5 business days',
    isCustomizable: false,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 79,
    stock: 15,
    images: [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-BED-002-1PC', colorName: 'Warm Teak', colorHex: '#7A5438', size: 'Single Unit', finish: 'Satin Polish', price: 14500, stock: 10 },
      { sku: 'SI-BED-002-2PC', colorName: 'Warm Teak', colorHex: '#7A5438', size: 'Set of 2', finish: 'Satin Polish', price: 27900, stock: 5 },
    ],
  },
  {
    name: 'Aravalli 3-Door Fluted Mirror Wardrobe',
    slug: 'aravalli-3-door-fluted-mirror-wardrobe',
    sku: 'SI-WAR-001',
    categorySlug: 'wardrobes',
    shortDescription:
      'Full-height 3-door wardrobe with soft-close hinges, locker drawer, and fluted veneer detail.',
    description:
      'Engineered with BWP grade plywood, natural teak veneer exterior, adjustable shelving, full-length dressing mirror, and concealed LED sensor strip ready.',
    basePrice: 68900,
    compareAtPrice: null,
    material: 'BWP Plywood & Natural Teak Veneer',
    dimensions: '150 cm (W) x 60 cm (D) x 215 cm (H)',
    finish: 'Matte Walnut Veneer',
    warranty: '5 Years Hardware & Structure',
    deliveryDays: '7 - 10 business days',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 88,
    stock: 4,
    images: [
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-WAR-001-3D', colorName: 'Warm Walnut', colorHex: '#5E402B', size: '3-Door (5 ft)', finish: 'Matte Veneer', price: 68900, stock: 3 },
      { sku: 'SI-WAR-001-4D', colorName: 'Warm Walnut', colorHex: '#5E402B', size: '4-Door (6.5 ft)', finish: 'Matte Veneer', price: 86500, stock: 2 },
    ],
  },
  {
    name: 'Narmada Sliding Glass & Oak Wardrobe',
    slug: 'narmada-sliding-glass-oak-wardrobe',
    sku: 'SI-WAR-002',
    categorySlug: 'wardrobes',
    shortDescription:
      'Space-saving 2-door sliding wardrobe with tinted bronze glass and warm oak interior.',
    description:
      'Ideal for contemporary bedrooms where swing clearance matters. Equipped with smooth anti-jump aluminum sliding tracks and organized trouser/saree racks.',
    basePrice: 74900,
    compareAtPrice: null,
    material: 'Engineered Hardwood & Tinted Toughened Glass',
    dimensions: '180 cm (W) x 62 cm (D) x 215 cm (H)',
    finish: 'Champagne Bronze & Oak',
    warranty: '5 Years Warranty',
    deliveryDays: '7 - 10 business days',
    isCustomizable: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 81,
    stock: 4,
    images: [
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
  {
    name: 'Rajamundry Grand 6-Seater Marble & Teak Dining Set',
    slug: 'rajamundry-grand-6-seater-marble-teak-dining-set',
    sku: 'SI-DIN-001',
    categorySlug: 'dining-tables-chairs',
    shortDescription:
      'Honed natural marble dining table paired with 6 curved solid teak upholstered chairs.',
    description:
      'Created for memorable family dinners, this 6-seater set anchors your dining room with a stain-sealed marble top resting on sculpted solid teak pedestal legs and ergonomic linen chairs.',
    basePrice: 89500,
    compareAtPrice: null,
    material: 'Solid Teak Wood & Italian Honed Marble',
    dimensions: '185 cm (L) x 95 cm (W) x 76 cm (H)',
    finish: 'Natural Teak & Cream Marble',
    warranty: '5 Years Structural Warranty',
    deliveryDays: '6 - 9 business days',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    popularityScore: 96,
    stock: 5,
    images: [
      '/images/dining-teak.jpg',
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-DIN-001-6S', colorName: 'Cream Marble / Teak', colorHex: '#E8DFD1', size: '6-Seater', finish: 'Honed Matte', price: 89500, stock: 4 },
      { sku: 'SI-DIN-001-4S', colorName: 'Cream Marble / Teak', colorHex: '#E8DFD1', size: '4-Seater', finish: 'Honed Matte', price: 66900, stock: 3 },
      { sku: 'SI-DIN-001-8S', colorName: 'Cream Marble / Teak', colorHex: '#E8DFD1', size: '8-Seater', finish: 'Honed Matte', price: 112000, stock: 2 },
    ],
  },
  {
    name: 'Daksha Solid Sheesham 4-Seater Dining Table Set',
    slug: 'daksha-solid-sheesham-4-seater-dining-set',
    sku: 'SI-DIN-002',
    categorySlug: 'dining-tables-chairs',
    shortDescription: 'Compact 4-seater solid wood dining table with 4 slatted back chairs.',
    description:
      'Warm wood grains meet practical proportions for apartment dining spaces. Finished with a heat-resistant matte lacquer.',
    basePrice: 41900,
    compareAtPrice: null,
    material: 'Solid Sheesham Wood',
    dimensions: '135 cm (L) x 85 cm (W) x 76 cm (H)',
    finish: 'Provincial Teak',
    warranty: '3 Years Warranty',
    deliveryDays: '4 - 6 business days',
    isCustomizable: false,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    popularityScore: 84,
    stock: 9,
    images: [
      'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
  {
    name: 'Surya Fluted Walnut Media & TV Console',
    slug: 'surya-fluted-walnut-media-tv-console',
    sku: 'SI-TVU-001',
    categorySlug: 'tv-units',
    shortDescription:
      'Low-profile 6-foot TV console with slatted sliding doors and concealed wire pass-through.',
    description:
      'Supports televisions up to 75 inches with effortless balance. Includes ventilated compartments for set-top boxes and soundbars.',
    basePrice: 32900,
    compareAtPrice: null,
    material: 'Solid Ash & Walnut Veneer',
    dimensions: '180 cm (W) x 44 cm (D) x 52 cm (H)',
    finish: 'Smoked Walnut',
    warranty: '3 Years Warranty',
    deliveryDays: '4 - 6 business days',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 87,
    stock: 10,
    images: [
      'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-TVU-001-6FT', colorName: 'Smoked Walnut', colorHex: '#4A3425', size: '6 Feet', finish: 'Matte Lacquer', price: 32900, stock: 6 },
      { sku: 'SI-TVU-001-5FT', colorName: 'Natural Oak', colorHex: '#B69168', size: '5 Feet', finish: 'Matte Lacquer', price: 28500, stock: 4 },
    ],
  },
  {
    name: 'Travertine Plinth Center Coffee Table',
    slug: 'travertine-plinth-center-coffee-table',
    sku: 'SI-COF-001',
    categorySlug: 'coffee-tables',
    shortDescription: 'Architectural honed stone coffee table with softly chamfered edges.',
    description:
      'A gallery-inspired focal piece for modern living spaces. Sealed against everyday tea and coffee rings while preserving tactile stone pores.',
    basePrice: 24500,
    compareAtPrice: null,
    material: 'Natural Honed Travertine & Hardwood Core',
    dimensions: '110 cm (L) x 65 cm (W) x 36 cm (H)',
    finish: 'Sandstone Matte',
    warranty: '2 Years Warranty',
    deliveryDays: '4 - 7 business days',
    isCustomizable: false,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: true,
    popularityScore: 89,
    stock: 7,
    images: [
      'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?auto=format&fit=crop&w=900&q=80',
      '/images/hero-living.jpg',
    ],
    variants: [],
  },
  {
    name: 'Kaveri Nesting Brass & Glass Coffee Tables (Set of 2)',
    slug: 'kaveri-nesting-brass-glass-coffee-tables',
    sku: 'SI-COF-002',
    categorySlug: 'coffee-tables',
    shortDescription:
      'Circular nesting center tables with brushed gold frame and smoked toughened glass.',
    description: 'Tucks cleanly together to save space or expands when hosting guests.',
    basePrice: 17900,
    compareAtPrice: null,
    material: 'Brushed Stainless Brass & Smoked Glass',
    dimensions: '80 cm Dia (Large) / 55 cm Dia (Small)',
    finish: 'Muted Antique Gold',
    warranty: '2 Years Warranty',
    deliveryDays: '3 - 5 business days',
    isCustomizable: false,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    popularityScore: 76,
    stock: 11,
    images: [
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
  {
    name: 'Pragati Executive Walnut Study & Office Desk',
    slug: 'pragati-executive-walnut-office-desk',
    sku: 'SI-OFF-001',
    categorySlug: 'office-furniture',
    shortDescription:
      'Wide study and executive work desk with two soft-close drawers and cable grommet.',
    description:
      'Tailored for home offices and studio cabins, blending generous tabletop depth with clean brass cable management.',
    basePrice: 29500,
    compareAtPrice: null,
    material: 'Solid Teak Legs & Walnut Veneer Top',
    dimensions: '150 cm (W) x 70 cm (D) x 75 cm (H)',
    finish: 'Warm Walnut Matte',
    warranty: '3 Years Warranty',
    deliveryDays: '4 - 6 business days',
    isCustomizable: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 80,
    stock: 8,
    images: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-OFF-001-150', colorName: 'Dark Walnut', colorHex: '#4E3524', size: '150 x 70 cm', finish: 'Matte', price: 29500, stock: 5 },
      { sku: 'SI-OFF-001-120', colorName: 'Natural Teak', colorHex: '#8C623E', size: '120 x 60 cm', finish: 'Matte', price: 24900, stock: 3 },
    ],
  },
  {
    name: 'Saanvi Arched Brass Wall Mirror',
    slug: 'saanvi-arched-brass-wall-mirror',
    sku: 'SI-DEC-001',
    categorySlug: 'home-decor',
    shortDescription:
      'Full-width arched entryway or dressing mirror framed in brushed champagne brass.',
    description:
      'Reflects natural light across foyers, dining walls, and dressing spaces with distortion-free Saint-Gobain mirror glass.',
    basePrice: 11800,
    compareAtPrice: null,
    material: 'Brushed Brass Frame & 5mm HD Mirror',
    dimensions: '75 cm (W) x 120 cm (H)',
    finish: 'Muted Champagne Gold',
    warranty: '2 Years Frame Warranty',
    deliveryDays: '3 - 5 business days',
    isCustomizable: false,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: false,
    popularityScore: 85,
    stock: 14,
    images: [
      'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
  {
    name: 'Linen & Raw Silk Blackout Curtain Pair (9 ft)',
    slug: 'linen-raw-silk-blackout-curtain-pair',
    sku: 'SI-CUR-001',
    categorySlug: 'curtains-furnishings',
    shortDescription: 'Weighted Belgian-style linen blend curtains with thermal blackout lining.',
    description:
      'Custom stitched in our Rajamahendravaram furnishing studio to block harsh afternoon sun while draping softly in warm neutral hues.',
    basePrice: 6400,
    compareAtPrice: null,
    material: 'Heavy Linen Blend with Blackout Backing',
    dimensions: '135 cm (W) x 274 cm (H) per panel (Pair)',
    finish: 'Pleated Eyelet or Pinch Pleat',
    warranty: '1 Year Stitching Warranty',
    deliveryDays: '3 - 5 business days',
    isCustomizable: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 77,
    stock: 25,
    images: [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-CUR-001-CRM-9', colorName: 'Alabaster Cream', colorHex: '#F0EAD8', size: '9 ft Door (Pair)', finish: 'Pinch Pleat', price: 6400, stock: 15 },
      { sku: 'SI-CUR-001-SND-7', colorName: 'Warm Sand', colorHex: '#CBBBA4', size: '7 ft Window (Pair)', finish: 'Eyelet', price: 5200, stock: 10 },
    ],
  },
  {
    name: 'Alabaster & Aged Brass Linear Chandelier',
    slug: 'alabaster-aged-brass-linear-chandelier',
    sku: 'SI-LGT-001',
    categorySlug: 'lighting',
    shortDescription:
      'Warm LED dining table pendant chandelier with hand-finished brass rod and frosted globes.',
    description:
      'Casts a warm 3000K architectural glow over dining tables and kitchen islands. Height-adjustable suspension rods included.',
    basePrice: 18900,
    compareAtPrice: null,
    material: 'Aged Brass & Frosted Opal Glass',
    dimensions: '110 cm (L) x 24 cm (W) x Adjustable Drop',
    finish: 'Brushed Antique Brass',
    warranty: '2 Years Electrical Warranty',
    deliveryDays: '3 - 5 business days',
    isCustomizable: false,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 83,
    stock: 10,
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
  {
    name: 'Bespoke L-Shape Matte Cream & Walnut Modular Kitchen',
    slug: 'bespoke-l-shape-modular-kitchen',
    sku: 'SI-KIT-001',
    categorySlug: 'modular-kitchens',
    shortDescription:
      'Turnkey marine-ply modular kitchen with anti-fingerprint acrylic shutters and soft-close baskets.',
    description:
      'Measured, 3D-visualized, and installed by our Rajamahendravaram modular kitchen specialists. Includes BWR/Marine ply carcass, quartz countertop coordination, tall pantry unit, and corner carousel options. Listed price represents a standard 10x8 ft L-shape starter configuration.',
    basePrice: 185000,
    compareAtPrice: null,
    material: 'BWR Marine Ply, Acrylic/Laminate Shutters, Soft-Close Channels',
    dimensions: 'Custom Fit (Starter 10 ft x 8 ft L-Shape)',
    finish: 'Matte Cashmere Cream & Walnut',
    warranty: '10 Years Modular Hardware & Carcass Warranty',
    deliveryDays: '18 - 25 days (Custom Fabrication & Install)',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    popularityScore: 94,
    stock: 10,
    images: [
      '/images/modular-kitchen.jpg',
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [
      { sku: 'SI-KIT-001-L', colorName: 'Cashmere & Walnut', colorHex: '#EAE2D6', size: 'L-Shape (10x8 ft)', finish: 'Anti-Fingerprint Matte', price: 185000, stock: 5 },
      { sku: 'SI-KIT-001-ISL', colorName: 'Cashmere & Walnut', colorHex: '#EAE2D6', size: 'Island Kitchen (14x10 ft)', finish: 'PU Lacquer', price: 295000, stock: 5 },
    ],
  },
  {
    name: 'Complete 3BHK Turnkey Interior Design Consultation & Execution',
    slug: 'complete-3bhk-turnkey-interior-design',
    sku: 'SI-INT-001',
    categorySlug: 'interior-design-services',
    shortDescription:
      'End-to-end 3D design, false ceiling, wardrobes, modular kitchen, TV unit, and furniture styling.',
    description:
      'Booking deposit / starter design package for homes in Rajamahendravaram, Kakinada, and across Andhra Pradesh. Includes on-site laser measurement, personalized moodboards, photorealistic 3D renders, material selection with Chinni & Sudhakar, and transparent milestone execution.',
    basePrice: 15000,
    compareAtPrice: null,
    material: 'Design Consultation, 3D Visualization & Site Measurement',
    dimensions: '2BHK / 3BHK / Villa Custom Scope',
    finish: 'Tailored Luxury Residential Aesthetic',
    warranty: '100% Adjustable Against Final Execution Contract',
    deliveryDays: 'Site visit within 48 hours in Rajamahendravaram',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: false,
    popularityScore: 91,
    stock: 20,
    images: [
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=900&q=80',
      '/images/hero-living.jpg',
    ],
    variants: [
      { sku: 'SI-INT-001-VISIT', colorName: 'Design Retainer', colorHex: '#B5945B', size: 'Site Visit + 3D Concept', finish: 'Full Home Scope', price: 15000, stock: 20 },
    ],
  },
  {
    name: 'Kashi Teakwood Backlit Pooja Mandir Unit',
    slug: 'kashi-teakwood-backlit-pooja-mandir-unit',
    sku: 'SI-POO-001',
    categorySlug: 'pooja-units',
    shortDescription:
      'CNC-carved jaali mandir unit in seasoned teak finish with warm LED cove and brass bell detailing.',
    description:
      'Crafted for serene Indian prayer rooms, featuring backlit om/lotus jaali panels, drawer storage for pooja essentials, pull-out diya tray, and durable PU matte teak polish.',
    basePrice: 38500,
    compareAtPrice: null,
    material: 'BWR Marine Ply, Teak Veneer & Brass Hardware',
    dimensions: '120 cm (W) x 45 cm (D) x 210 cm (H)',
    finish: 'Royal Natural Teak Matte',
    warranty: '5 Years Carpentry Warranty',
    deliveryDays: '10 - 14 business days',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 90,
    stock: 6,
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
  {
    name: 'Aurelia Halo Backlit Vanity & Dressing Unit',
    slug: 'aurelia-halo-backlit-vanity-dressing-unit',
    sku: 'SI-DRS-001',
    categorySlug: 'dressing-units',
    shortDescription:
      'Full-length backlit dressing mirror unit with concealed jewelry shelves and soft-close drawers.',
    description:
      'Designed to pair effortlessly with custom wardrobes, offering hidden behind-mirror shelving, velvet-lined accessory drawers, and warm touch-sensor halo lighting.',
    basePrice: 29500,
    compareAtPrice: null,
    material: 'HDHMR / Marine Ply & Fluted Laminate',
    dimensions: '90 cm (W) x 40 cm (D) x 210 cm (H)',
    finish: 'Warm Beige & Champagne Gold',
    warranty: '5 Years Warranty',
    deliveryDays: '8 - 12 business days',
    isCustomizable: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 86,
    stock: 8,
    images: [
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
  {
    name: 'Morampudi Foyer Bench & Ventilated Shoe Rack',
    slug: 'morampudi-foyer-bench-ventilated-shoe-rack',
    sku: 'SI-SHO-001',
    categorySlug: 'shoe-racks',
    shortDescription:
      'Dual-compartment entryway shoe cabinet with upholstered seating bench and key console.',
    description:
      'Built for tidy Indian foyers, accommodating 18–24 pairs with slatted ventilation shutters, cushioned linen seating top, and umbrella/umbrella-stand bay.',
    basePrice: 22900,
    compareAtPrice: null,
    material: 'BWR Plywood, Oak Laminate & Performance Linen Bench',
    dimensions: '135 cm (W) x 38 cm (D) x 110 cm (H)',
    finish: 'Natural Oak & Espresso Trim',
    warranty: '5 Years Warranty',
    deliveryDays: '7 - 10 business days',
    isCustomizable: true,
    isFeatured: false,
    isBestSeller: true,
    isNewArrival: true,
    popularityScore: 84,
    stock: 10,
    images: [
      'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
  {
    name: 'Godavari Glass & Walnut Crockery Display Unit',
    slug: 'godavari-glass-walnut-crockery-display-unit',
    sku: 'SI-CRK-001',
    categorySlug: 'crockery-units',
    shortDescription:
      'Floor-to-ceiling dining crockery unit with fluted tinted glass doors and warm shelf lights.',
    description:
      'Custom dining storage combining open serveware counter, soft-close cutlery drawers, and anodized aluminium-framed tinted glass display shutters.',
    basePrice: 48900,
    compareAtPrice: null,
    material: 'BWR Marine Ply, Walnut Veneer & Tinted Toughened Glass',
    dimensions: '150 cm (W) x 45 cm (D) x 215 cm (H)',
    finish: 'Rich Walnut & Brushed Bronze',
    warranty: '7 Years Modular Warranty',
    deliveryDays: '12 - 16 business days',
    isCustomizable: true,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 88,
    stock: 5,
    images: [
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
  {
    name: 'Executive Office & Retail Commercial Interior Fit-Out',
    slug: 'executive-office-retail-commercial-interior',
    sku: 'SI-COM-001',
    categorySlug: 'commercial-spaces',
    shortDescription:
      'Turnkey reception counters, acoustic workstations, and bespoke retail display panelling.',
    description:
      'Custom commercial interior execution for offices, clinics, boutiques, and showrooms across Rajamahendravaram & East Godavari. Includes 3D layouts, custom millwork, and lighting coordination.',
    basePrice: 125000,
    compareAtPrice: null,
    material: 'Commercial Grade Ply, Stone Laminate & Acoustic Panelling',
    dimensions: 'Custom Commercial Floorplate',
    finish: 'Architectural Walnut & Matte Charcoal',
    warranty: '5 Years Commercial Woodwork Warranty',
    deliveryDays: '15 - 28 days (Custom Execution)',
    isCustomizable: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    popularityScore: 82,
    stock: 10,
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    ],
    variants: [],
  },
];

async function seed() {
  console.log('Connecting to MongoDB for seeding...');
  await connectDatabase();

  // 1. Admin User (idempotent)
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@splendorinteriors.in').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@Splendor2026';
  const adminName = process.env.SEED_ADMIN_NAME || 'Splendor Admin';
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await UserModel.updateOne(
    { email: adminEmail },
    {
      $set: {
        name: adminName,
        phone: '8341162234',
        passwordHash: adminHash,
        role: 'SUPER_ADMIN',
        isActive: true,
      },
      $setOnInsert: { email: adminEmail },
    },
    { upsert: true }
  );

  // 2. Store Settings (preserve admin edits if already present)
  for (const [key, value] of Object.entries(DEFAULT_STORE_SETTINGS)) {
    await StoreSettingModel.updateOne(
      { key },
      { $setOnInsert: { key, value, group: 'store' } },
      { upsert: true }
    );
  }

  // 3. Categories (upsert the 8 canonical categories and deactivate older non-listed ones without deleting)
  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const saved = await CategoryModel.findOneAndUpdate(
      { slug: cat.slug },
      {
        $set: {
          name: cat.name,
          description: cat.description,
          imageUrl: cat.imageUrl,
          displayOrder: cat.displayOrder,
          isActive: true,
        },
        $setOnInsert: { slug: cat.slug },
      },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.slug, saved.id);
  }
  await CategoryModel.updateMany(
    { slug: { $nin: CANONICAL_CATEGORY_SLUGS } },
    { $set: { isActive: false } }
  );

  // 4. Demo Products (idempotent by slug)
  for (const item of PRODUCTS) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) continue;

    const existing = await ProductModel.findOne({ slug: item.slug }).select('_id').lean();
    if (existing) continue;

    await ProductModel.create({
      name: item.name,
      slug: item.slug,
      sku: item.sku,
      shortDescription: item.shortDescription,
      description: item.description,
      basePrice: item.basePrice,
      compareAtPrice: item.compareAtPrice,
      categoryId,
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
      images: item.images.map((url, idx) => ({
        url,
        altText: item.name,
        sortOrder: idx,
        isPrimary: idx === 0,
      })),
      variants: item.variants.map((v) => ({
        sku: v.sku,
        colorName: v.colorName,
        colorHex: v.colorHex,
        size: v.size,
        finish: v.finish,
        price: v.price,
        stock: v.stock,
        isActive: true,
      })),
    });
  }

  // 5. Homepage Banners (seed only if empty)
  const existingBanners = await HomepageBannerModel.countDocuments();
  if (existingBanners === 0) {
    await HomepageBannerModel.insertMany([
      {
        title: 'Transform Your House Into Your Dream Home',
        subtitle: 'Discover elegant furniture and beautiful interiors crafted for your lifestyle.',
        ctaText: 'Explore Collection',
        ctaLink: '/products',
        imageUrl: '/images/hero-living.jpg',
        placement: 'HERO',
        sortOrder: 1,
        isActive: true,
      },
      {
        title: 'Bespoke Modular Kitchens & Wardrobes',
        subtitle:
          'Custom 3D planning, marine-grade plywood, and installation across Rajamahendravaram.',
        ctaText: 'Book Consultation',
        ctaLink: '/interior-design',
        imageUrl: '/images/modular-kitchen.jpg',
        placement: 'PROMO_PRIMARY',
        sortOrder: 1,
        isActive: true,
      },
      {
        title: 'Custom Wardrobes, TV Units & Crockery Showcases',
        subtitle: 'Visit our Morampudi showroom or enquire directly on WhatsApp (8341162234).',
        ctaText: 'Explore Wardrobes',
        ctaLink: '/category/wardrobes',
        imageUrl: '/images/dining-teak.jpg',
        placement: 'PROMO_SECONDARY',
        sortOrder: 1,
        isActive: true,
      },
      {
        title: 'Signature Modular Kitchen Craftsmanship',
        subtitle: 'Marine-grade cabinetry balanced with quartz counters and soft-close storage.',
        ctaText: 'View Modular Kitchens',
        ctaLink: '/category/modular-kitchens',
        imageUrl: '/images/modular-kitchen.jpg',
        placement: 'INSPIRATION',
        sortOrder: 1,
        isActive: true,
      },
      {
        title: 'Serene Wardrobes & Dressing Sanctuaries',
        subtitle: 'Tailored bedroom storage, backlit mirrors, and warm timber veneers.',
        ctaText: 'View Dressing Units',
        ctaLink: '/category/dressing-units',
        imageUrl:
          'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=80',
        placement: 'INSPIRATION',
        sortOrder: 2,
        isActive: true,
      },
      {
        title: 'Architectural Living TV & Crockery Units',
        subtitle: 'Fluted console styling, warm ambient lighting, and dining cabinetry.',
        ctaText: 'Explore TV Units',
        ctaLink: '/category/tv-units',
        imageUrl: '/images/hero-living.jpg',
        placement: 'INSPIRATION',
        sortOrder: 3,
        isActive: true,
      },
    ]);
  }

  // 6. Sample Coupon (idempotent)
  await CouponModel.updateOne(
    { code: 'SPLENDOR10' },
    {
      $setOnInsert: {
        code: 'SPLENDOR10',
        description:
          'Sample showroom welcome coupon (10% off up to ₹5,000 on orders above ₹15,000)',
        discountType: 'PERCENT',
        discountValue: 10,
        minOrderAmount: 15000,
        maxDiscount: 5000,
        isActive: true,
      },
    },
    { upsert: true }
  );

  console.log('MongoDB seed completed successfully.');
}

seed()
  .catch((err) => {
    console.error('MongoDB seed error:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
