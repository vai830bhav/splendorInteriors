# Splendor Interiors — Furniture & Interior Design Catalogue & Enquiry Platform

Complete full-stack furniture catalogue, interior design showcase, and customer enquiry portal for **Splendor Interiors**, located in Morampudi, Rajamahendravaram, Andhra Pradesh, India.

## Business Details
- **Brand:** Splendor Interiors
- **Showroom Address:** 89-25-31/3, Beside SBI, Sai Nagar, Morampudi, Rajamahendravaram, Andhra Pradesh, India.
- **Contacts:** Chinni (`8341162234`) · Sudhakar (`9866237360`) · Manohar (`9491115400`)
- **Instagram:** [@splendor_interior_rjy](https://www.instagram.com/splendor_interior_rjy/)
- **Currency:** Indian Rupee (`₹`)

## Tech Stack
- **Frontend:** React 19, Vite, TypeScript, Tailwind CSS v4, React Router v7, Axios, Lucide React
- **Backend:** Node.js, Express.js, TypeScript, Zod, Helmet, CORS, Express Rate Limit, Multer, JWT, bcryptjs
- **Database:** MongoDB + Mongoose ODM (supports local MongoDB and MongoDB Atlas)
- **Integrations:** Cloudinary (with local `/uploads` fallback), WhatsApp click-to-chat, direct Phone & Product Enquiry system

## Project Structure
```text
├── backend/
│   ├── Dockerfile                 # Multi-stage production backend image
│   └── src/
│       ├── config/                # env.ts & MongoDB database.ts connection manager
│       ├── models/                # Mongoose models (User, Address, Category, Product, Wishlist, HomepageBanner, StoreSetting, CustomerInquiry, Review, Coupon, NewsletterSubscriber)
│       ├── middleware/            # auth, admin RBAC, rate limiting, error handling
│       ├── routes/                # auth, catalog, wishlist, inquiries, admin, seo
│       ├── services/              # settings, storage (Cloudinary/local)
│       ├── utils/                 # PIN code delivery estimator, slugify, errors
│       └── seed.ts                # Idempotent MongoDB seed
├── frontend/
│   ├── Dockerfile                 # Multi-stage React + Vite -> Nginx image
│   ├── nginx.conf                 # SPA routing & /api reverse proxy
│   └── src/
│       ├── components/            # Header, Footer, ProductCard, QuickViewModal, WhatsAppFloatButton
│       ├── context/               # StoreContext (Auth, Wishlist, Config, QuickView)
│       └── pages/                 # Public Catalogue (/) & Admin Management Portal (/admin/*)
└── docker-compose.yml             # MongoDB + Backend + Frontend services
```

## Local Development Setup

### 1. Start MongoDB
```powershell
net start MongoDB
# or with Docker:
docker compose up -d mongodb
```

### 2. Install Dependencies & Seed
```powershell
npm.cmd --prefix backend install
npm.cmd --prefix frontend install
npm.cmd --prefix backend run seed
```

### 3. Run Development Servers
```powershell
npm.cmd run dev:backend
npm.cmd run dev:frontend
```
- **Catalogue Website:** `http://localhost:5173/`
- **Admin Login:** `http://localhost:5173/admin/login`
- **Admin Dashboard:** `http://localhost:5173/admin/dashboard`
