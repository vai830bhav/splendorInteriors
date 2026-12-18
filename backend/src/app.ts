import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import path from 'path';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { AppError } from './utils/errors.js';
import authRoutes from './routes/auth.routes.js';
import catalogRoutes, { categoriesRouter } from './routes/catalog.routes.js';
import wishlistRoutes from './routes/wishlist.routes.js';
import inquiryRoutes from './routes/inquiry.routes.js';
import adminRoutes from './routes/admin.routes.js';
import seoRoutes from './routes/seo.routes.js';

function isOriginAllowed(origin: string): boolean {
  const normalized = origin.trim().replace(/\/+$/, '');
  if (env.allowedOrigins.includes(normalized)) {
    return true;
  }

  for (const pattern of env.allowedOrigins) {
    if (pattern.includes('*')) {
      const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[a-zA-Z0-9-]+');
      if (new RegExp(`^${escaped}$`).test(normalized)) {
        return true;
      }
    }
  }

  if (env.allowVercelPreviews && /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(normalized)) {
    return true;
  }

  if (
    env.nodeEnv !== 'production' &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalized)
  ) {
    return true;
  }

  return false;
}

export function createApp() {
  const app = express();

  // Render and Nginx reverse proxies forward client IPs via X-Forwarded-For
  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const corsOptions: cors.CorsOptions = {
    origin: (origin, callback) => {
      if (!origin || isOriginAllowed(origin)) {
        callback(null, true);
      } else {
        callback(new AppError('CORS policy blocked this origin.', 403, 'CORS_BLOCKED'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    optionsSuccessStatus: 204,
  };

  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser(env.cookieSecret));
  app.use('/api', apiLimiter);

  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      service: 'Splendor Interiors Catalogue API',
      endpoints: {
        health: '/api/health',
        categories: '/api/categories',
        products: '/api/products',
        inquiries: '/api/inquiries',
      },
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'Splendor Interiors Catalogue API',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/categories', categoriesRouter);
  app.use('/api', catalogRoutes);
  app.use('/api/wishlist', wishlistRoutes);
  app.use('/api/inquiries', inquiryRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/', seoRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
