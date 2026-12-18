import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UserModel, type UserRole } from '../models/index.js';
import { AppError } from '../utils/errors.js';

export interface AuthPayload {
  userId: string;
  role: UserRole;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        role: UserRole;
        phone: string | null;
      };
    }
  }
}

export function signAuthToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && typeof req.cookies.splendor_token === 'string') {
    return req.cookies.splendor_token;
  }
  return null;
}

export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;
    const user = await UserModel.findById(decoded.userId)
      .select('email name role phone isActive')
      .lean();
    if (user && user.isActive) {
      req.user = {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone ?? null,
      };
    }
  } catch {
    // Invalid or expired optional token is ignored for public/guest routes
  }
  return next();
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) {
    return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;
    const user = await UserModel.findById(decoded.userId)
      .select('email name role phone isActive')
      .lean();
    if (!user || !user.isActive) {
      return next(new AppError('Account not found or inactive.', 401, 'UNAUTHORIZED'));
    }
    req.user = {
      id: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone ?? null,
    };
    return next();
  } catch {
    return next(new AppError('Invalid or expired session token.', 401, 'INVALID_TOKEN'));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
  }
  if (req.user.role !== 'ADMIN' && req.user.role !== 'SUPER_ADMIN') {
    return next(new AppError('Admin privileges required.', 403, 'FORBIDDEN'));
  }
  return next();
}
