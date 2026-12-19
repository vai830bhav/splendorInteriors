# Splendor Interiors – Static React Website

**Splendor Interiors — For Beautiful Living Ideas**  
89-25-31/3, Beside SBI, Sai Nagar, Morampudi, Rajamahendravaram, Andhra Pradesh, India.

A fully static, responsive React + Vite + TypeScript furniture catalogue and interior design showcase built for **AWS S3 + CloudFront** deployment with zero backend or database dependencies.

## Features

- **8 Curated Categories:** Modular Kitchens, Wardrobes, TV Units, Pooja Units, Dressing Units, Shoe Racks, Crockery Units, and Commercial Spaces.
- **23 Furniture & Interior Catalogue Items:** Full image galleries with zoom, INR pricing, material/dimension specs, customizable variants, and client-side search, category filtering, price filters, sorting, and pagination (`frontend/src/data/products.json`).
- **WhatsApp-First Enquiry Flows:** Product detail enquiry form, Quick View inquiry CTA, Contact Us showroom inquiry form, and Interior Design consultation booking all generate structured pre-filled WhatsApp messages for `918341162234` (Chinni).
- **Showroom & Brand Details:** Business contacts (Chinni: `8341162234`, Sudhakar: `9866237360`), office hours (`Monday – Saturday: 9:30 AM – 7:00 PM`, `Sunday: Closed`), Instagram (`@splendor_interiors_rjy`), Google Maps directions & embed, Light/Dark theme switcher, and Framer Motion animations (`prefers-reduced-motion` aware).
- **Client-Side Persistence:** Theme preference, PIN delivery zone estimation, newsletter signup confirmation, and product reviews operate completely client-side (`localStorage` + static logic).

## Project Structure

```text
frontend/
  public/
    images/          # Official logo (Logo.jpeg) and local interior images
    robots.txt       # Search crawler rules
    sitemap.xml      # Static route sitemap
  src/
    components/      # Header, Footer, Layout, ProductCard, QuickViewModal, MotionPrimitives, WhatsAppFloatButton
    context/         # StoreContext (static config, categories, theme, toasts)
    data/            # categories.json, products.json, store.json (editable static data) + typed helpers
    hooks/           # useSEO.ts
    lib/             # catalogService.ts (search/filter/sort/reviews/PIN check), format.ts
    pages/           # HomePage, ShopPage, ProductDetailsPage, InfoPages (About, Contact, Interior Design, FAQ, Policies, 404)
    types/           # TypeScript interfaces
```

## Updating Products, Categories, or Business Details

1. Edit `frontend/src/data/products.json` to add, update, or reorder products (add images inside `frontend/public/images/`).
2. Edit `frontend/src/data/categories.json` to update categories and category images.
3. Edit `frontend/src/data/store.json` to update announcement text, banners, showroom contacts, hours, or testimonials.
4. Rebuild (`npm --prefix frontend run build`) and sync `frontend/dist/` to S3 + invalidate CloudFront.

## Local Development

```bash
npm --prefix frontend install
npm --prefix frontend run dev
```

Visit `http://localhost:5173`.

## Production Build

```bash
npm --prefix frontend run build
```

The production static bundle is generated in `frontend/dist/`.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete AWS S3 + CloudFront deployment instructions.
