export interface CanonicalCategorySpec {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  legacySlugs?: string[];
}

export const CANONICAL_CATEGORIES: CanonicalCategorySpec[] = [
  {
    name: 'Modular Kitchens',
    slug: 'modular-kitchens',
    description:
      'Custom L-shaped, parallel, U-shaped, and island modular kitchens crafted with marine plywood and German hardware.',
    imageUrl: '/images/modular-kitchen.jpg',
    displayOrder: 1,
    legacySlugs: ['modular-kitchen'],
  },
  {
    name: 'Wardrobes',
    slug: 'wardrobes',
    description:
      'Sliding, hinged, and walk-in wardrobes tailored with soft-close hinges, loft storage, and warm wood veneers.',
    imageUrl:
      'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80',
    displayOrder: 2,
  },
  {
    name: 'TV Units',
    slug: 'tv-units',
    description:
      'Floating and floor-standing entertainment units with concealed cable routing, fluted panels, and ambient lighting.',
    imageUrl:
      'https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=900&q=80',
    displayOrder: 3,
  },
  {
    name: 'Pooja Units',
    slug: 'pooja-units',
    description:
      'Serene teak and CNC-jaali mandir cabinets designed with brass bell detailing and concealed storage drawers.',
    imageUrl:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
    displayOrder: 4,
  },
  {
    name: 'Dressing Units',
    slug: 'dressing-units',
    description:
      'Full-length mirror dressers, backlit vanity consoles, and jewelry-organizer storage crafted for bedrooms.',
    imageUrl:
      'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=80',
    displayOrder: 5,
  },
  {
    name: 'Shoe Racks',
    slug: 'shoe-racks',
    description:
      'Ventilated foyer shoe cabinets with cushioned seating benches and sleek entryway display shelves.',
    imageUrl:
      'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=900&q=80',
    displayOrder: 6,
  },
  {
    name: 'Crockery Units',
    slug: 'crockery-units',
    description:
      'Glass-fronted dining sideboards, tall bar-cum-crockery towers, and warm backlit display cabinetry.',
    imageUrl:
      'https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=900&q=80',
    displayOrder: 7,
  },
  {
    name: 'Commercial Spaces',
    slug: 'commercial-spaces',
    description:
      'Turnkey showroom interiors, executive offices, reception desks, clinics, and retail display woodwork.',
    imageUrl:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    displayOrder: 8,
  },
];

export const CANONICAL_CATEGORY_SLUGS = CANONICAL_CATEGORIES.map((c) => c.slug);

export function resolveCanonicalSlug(requestedSlug: string): CanonicalCategorySpec | undefined {
  return CANONICAL_CATEGORIES.find(
    (c) => c.slug === requestedSlug || c.legacySlugs?.includes(requestedSlug)
  );
}
