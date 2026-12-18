# Splendor Interiors — Admin & Store Owner Guide

## 1. Admin Login
- Login URL: `/admin/login`
- Dashboard URL: `/admin/dashboard`
- Seeded credentials come from `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `backend/.env`.

## 2. Managing Customer Enquiries (`/admin/inquiries`)
- View all product enquiries, general showroom enquiries, and interior design consultation requests.
- Inspect customer name, clickable phone/email, interested product link, message, and exact date/time.
- Update enquiry status between **`New`**, **`Contacted`**, **`Converted`**, and **`Closed`**.
- Delete spam or obsolete enquiries with the Delete button.

## 3. Managing Products, Categories, Inventory & Settings
- **Products & Categories (`/admin/products`):** Add/edit/delete products, upload multiple images, configure color/size/finish variants, and manage categories.
- **Inventory & Stock (`/admin/inventory`):** Update product and variant stock levels.
- **Banners & Featured (`/admin/banners`):** Manage hero/promotional banners and curate Featured, Best Seller, and New Arrival items.
- **Store Settings (`/admin/settings`):** Update primary WhatsApp contact (`Chinni`, `Sudhakar`, `Manohar`), showroom hours, announcement text, and showroom offer codes.
