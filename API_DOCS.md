# Splendor Interiors — REST API Documentation

Base URL: `http://localhost:5000/api`

## Authentication
Send JWT via `Authorization: Bearer <token>` header or HTTP-only `splendor_token` cookie.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Health check & MongoDB connection state |
| `GET` | `/config/public` | Public | Public store config, contacts, WhatsApp desk, storage flags |
| `GET` | `/banners` | Public | Active homepage banners |
| `GET` | `/categories` | Public | Active categories with product counts |
| `GET` | `/categories/:slug` | Public | Single category details |
| `GET` | `/products` | Public | Catalogue listing (`search`, `category`, `minPrice`, `maxPrice`, `sort`, `featured`, `bestSeller`, `newArrival`, `page`, `limit`) |
| `GET` | `/products/:slug` | Public | Product details, images, variants, reviews, related & complementary items |
| `POST` | `/products/:id/reviews` | Public/Auth | Submit product review and update rating aggregate |
| `GET` | `/delivery-check?pinCode=533105` | Public | Check PIN code delivery & assembly estimation |
| `POST` | `/newsletter` | Public | Subscribe email to newsletter |
| `POST` | `/inquiries` | Public | Submit customer product / general / interior design enquiry |
| `POST` | `/auth/register` | Public | Register user account |
| `POST` | `/auth/login` | Public | User login |
| `POST` | `/auth/admin-login` | Public | Admin/Staff login (requires `ADMIN` or `SUPER_ADMIN`) |
| `POST` | `/auth/logout` | Public | Clear session cookie |
| `GET` | `/auth/me` | Auth | Current user profile & saved addresses |
| `PUT` | `/auth/profile` | Auth | Update name & phone |
| `POST` | `/auth/addresses` | Auth | Save address |
| `DELETE` | `/auth/addresses/:id` | Auth | Delete saved address |
| `GET` | `/wishlist` | Auth | Get user wishlist |
| `POST` | `/wishlist` | Auth | Add product to wishlist |
| `DELETE` | `/wishlist/:productId` | Auth | Remove product from wishlist |
| `GET` | `/admin/overview` | Admin | Enquiry & catalogue KPIs, recent enquiries, low stock |
| `POST` | `/admin/upload` | Admin | Multipart upload to Cloudinary or `/uploads` |
| `GET/POST/PUT/DELETE` | `/admin/products` | Admin | Full product & variant CRUD |
| `PATCH` | `/admin/products/:id/flags` | Admin | Toggle featured, best seller, new arrival, or active visibility |
| `PATCH` | `/admin/inventory/:id` | Admin | Quick stock update for base product or variant |
| `GET/POST/PUT/DELETE` | `/admin/categories` | Admin | Category CRUD |
| `GET` | `/admin/customers` | Admin | Registered users list |
| `GET/PATCH/DELETE` | `/admin/inquiries` | Admin | View, filter, update status (`New`, `Contacted`, `Converted`, `Closed`), and delete enquiries |
| `GET/POST/PUT/DELETE` | `/admin/banners` | Admin | Homepage banner CRUD |
| `GET/POST/DELETE` | `/admin/coupons` | Admin | Showroom reference offer codes |
| `GET/PUT` | `/admin/settings` | Admin | Store settings, WhatsApp desk, business hours |
