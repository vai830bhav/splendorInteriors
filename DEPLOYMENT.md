# AWS S3 + CloudFront Static Deployment Guide — Splendor Interiors

Splendor Interiors builds to pure static HTML, CSS, JavaScript, and image assets (`frontend/dist/`). No Node.js server, Express API, or MongoDB database is required.

---

## 1. Build the Static Production Bundle

Run from the repository root (or inside `frontend/`):

```bash
npm --prefix frontend ci
npm --prefix frontend run build
```

Verify the generated output in `frontend/dist/` includes:
- `index.html`
- `assets/*.js` and `assets/*.css`
- `images/Logo.jpeg`, `images/hero-living.jpg`, `images/dining-teak.jpg`, `images/modular-kitchen.jpg`
- `robots.txt` and `sitemap.xml`

Test the static build locally before uploading:

```bash
npm --prefix frontend run preview
```

---

## 2. Create and Configure the Amazon S3 Bucket

1. Open **AWS Console → S3 → Create bucket**.
   - Choose a globally unique bucket name (for example `splendor-interiors-static`).
   - Region: choose a region close to users in India (e.g., **ap-south-1 (Mumbai)** or **ap-south-2 (Hyderabad)**).

### Recommended Option A: CloudFront Origin Access Control (OAC) — Private S3 Bucket

Keep **Block all public access** **enabled** on the S3 bucket and let CloudFront read objects securely via OAC:

1. Upload `frontend/dist/` into the S3 bucket root.
2. In **CloudFront → Create distribution**:
   - **Origin domain:** Select your S3 bucket (`splendor-interiors-static.s3.ap-south-1.amazonaws.com`).
   - **Origin access:** Choose **Origin access control settings (recommended)** and click **Create new OAC**.
   - **Viewer protocol policy:** **Redirect HTTP to HTTPS**.
   - **Default root object:** `index.html`.
   - **Price class:** Select what suits your region (e.g., *Use all edge locations* or *North America, Europe, Asia, Middle East, and Africa*).
3. After creating the distribution, click **Copy policy** in the CloudFront banner and paste it into **S3 → Bucket → Permissions → Bucket policy** so CloudFront can read the bucket.

### Option B: S3 Static Website Hosting + Public Bucket Policy

If you enable S3 Static Website Hosting directly:
1. Disable **Block all public access** on the bucket.
2. Go to **Properties → Static website hosting → Enable**:
   - **Index document:** `index.html`
   - **Error document:** `index.html` (ensures React Router routes load properly).
3. Add a public read **Bucket policy** (replace `YOUR-BUCKET-NAME`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
    }
  ]
}
```

---

## 3. Configure CloudFront SPA Routing (Critical for Client-Side Routes)

Because React Router handles paths like `/products`, `/category/modular-kitchens`, `/product/morampudi-royal-teak-6-seater-dining-set`, `/about`, and `/contact` on the client side, CloudFront must return `/index.html` with HTTP `200` when S3 returns `403` or `404`:

1. Open your distribution in **AWS Console → CloudFront**.
2. Go to **Error pages → Create custom error response**:
   - **Error 1:**
     - **HTTP error code:** `403: Forbidden`
     - **Customize error response:** `Yes`
     - **Response page path:** `/index.html`
     - **HTTP Response Code:** `200: OK`
   - **Error 2:**
     - **HTTP error code:** `404: Not Found`
     - **Customize error response:** `Yes`
     - **Response page path:** `/index.html`
     - **HTTP Response Code:** `200: OK`

This preserves SPA refreshes and direct deep links across every route, while React Router's `*` fallback renders the in-app 404 page (`NotFoundPage`) for unknown URLs.

---

## 4. Upload & Cache Strategy via AWS CLI

First deploy hashed assets cleanly and keep `index.html` short-cached so updates take effect immediately:

```bash
# Sync hashed static assets (JS/CSS/images) with long browser caching
aws s3 sync frontend/dist s3://YOUR-BUCKET-NAME --delete --exclude "index.html" --cache-control "public, max-age=31536000, immutable"

# Upload index.html with no-cache so browsers always fetch the latest manifest
aws s3 cp frontend/dist/index.html s3://YOUR-BUCKET-NAME/index.html --cache-control "no-cache, no-store, must-revalidate" --content-type "text/html"
```

After updating files, invalidate the CloudFront edge cache (replace `YOUR_DISTRIBUTION_ID`):

```bash
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

---

## 5. Custom Domain & HTTPS (Optional)

1. Request an SSL certificate in **AWS Certificate Manager (ACM)** in region **`us-east-1` (N. Virginia)** for `yourdomain.com` and `www.yourdomain.com`.
2. Attach the certificate and Alternate domain names (CNAMEs) in your **CloudFront Distribution settings**.
3. Point your DNS (Route 53 `A`/`AAAA` Alias record or Cloudflare/domain registrar `CNAME`) to the CloudFront domain name (`dxxxxxxxxxxxx.cloudfront.net`).
