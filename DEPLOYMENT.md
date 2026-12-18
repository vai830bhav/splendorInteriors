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
