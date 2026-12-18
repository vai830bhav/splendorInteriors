import { Router } from 'express';
import { CategoryModel, ProductModel } from '../models/index.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/errors.js';

const router = Router();

router.get('/robots.txt', (_req, res) => {
  const siteUrl = env.frontendUrl.replace(/\/$/, '');
  res.type('text/plain').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /account',
      `Sitemap: ${siteUrl}/sitemap.xml`,
    ].join('\n')
  );
});

router.get(
  '/sitemap.xml',
  asyncHandler(async (_req, res) => {
    const siteUrl = env.frontendUrl.replace(/\/$/, '');
    const [categories, products] = await Promise.all([
      CategoryModel.find({ isActive: true }).select('slug updatedAt').lean(),
      ProductModel.find({ isActive: true }).select('slug updatedAt').lean(),
    ]);

    const staticPages = [
      '/',
      '/products',
      '/about',
      '/contact',
      '/interior-design',
      '/faq',
      '/privacy-policy',
      '/terms',
      '/shipping-returns',
    ];

    const urls = [
      ...staticPages.map((p) => `<url><loc>${siteUrl}${p}</loc><changefreq>weekly</changefreq></url>`),
      ...categories.map(
        (c) =>
          `<url><loc>${siteUrl}/category/${c.slug}</loc><lastmod>${new Date(c.updatedAt).toISOString()}</lastmod></url>`
      ),
      ...products.map(
        (p) =>
          `<url><loc>${siteUrl}/product/${p.slug}</loc><lastmod>${new Date(p.updatedAt).toISOString()}</lastmod></url>`
      ),
    ];

    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    );
  })
);

export default router;
