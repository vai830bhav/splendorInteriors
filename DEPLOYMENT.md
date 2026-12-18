# Splendor Interiors — AWS EC2 + Docker Compose + MongoDB Atlas Deployment Guide

## 1. Environment Configuration
Ensure your `.env` (or `backend/.env`) on EC2 contains:
- `MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/splendor_interiors?retryWrites=true&w=majority"`
- `FRONTEND_URL="https://yourdomain.com"`
- `BACKEND_PUBLIC_URL="https://yourdomain.com"` (or your API origin)
- `JWT_SECRET` (random 32+ characters)
- `COOKIE_SECRET` (random secret)
- Optional: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

## 2. Redeploying Updated Application on EC2
SSH into your EC2 instance, pull the updated repository, and rebuild/restart the Docker Compose services:

```bash
cd /path/to/shopping
git pull origin main

# Rebuild backend and frontend Docker images cleanly and restart containers
docker compose up -d --build --remove-orphans

# Verify containers and health check
docker compose ps
curl -s http://localhost:5000/api/health
```

*(Note: Existing products, categories, admin users, banners, and settings in MongoDB Atlas are preserved—do not drop your database. Only run `docker compose exec backend node dist/seed.js` if seeding a fresh empty database.)*

---

# Splendor Interiors — Vercel + Render + MongoDB Atlas Deployment Guide

## 1. Backend on Render (`backend` folder)
- **Root Directory:** `backend`
- **Runtime:** Node.js (Node 20+)
- **Build Command:** `npm ci && npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Required Render Environment Variables:**
  - `NODE_ENV=production`
  - `MONGODB_URI` (your MongoDB Atlas `mongodb+srv://...` connection string)
  - `JWT_SECRET` (random 32+ char string)
  - `COOKIE_SECRET` (random 32+ char string)
  - `FRONTEND_URL` (`https://your-project.vercel.app`)
  - `CORS_ORIGINS` (`https://your-project.vercel.app,http://localhost:5173`)
  - `CORS_ALLOW_VERCEL_PREVIEWS` (`true` if you want Vercel preview URLs allowed, or `false`)
  - `BACKEND_PUBLIC_URL` (`https://your-render-service.onrender.com`)
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (strongly recommended for persistent uploads on Render)

## 2. Frontend on Vercel (`frontend` folder)
- **Root Directory:** `frontend`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** Configured in `frontend/vercel.json`
- **Vercel Environment Variables:**
  - `VITE_API_URL` (`https://your-render-service.onrender.com`)
  - `VITE_SITE_URL` (`https://your-project.vercel.app`)

## 3. MongoDB Atlas Network Access
In MongoDB Atlas -> **Network Access** -> **Add IP Address**, allow Render's outbound IPs (or `0.0.0.0/0` with strong database user credentials if using Render dynamic outbound IPs).
