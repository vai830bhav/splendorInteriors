import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { z } from 'zod';
import { AddressModel, UserModel } from '../models/index.js';
import { env } from '../config/env.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(191),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid phone number').optional(),
  password: z.string().min(8).max(100),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const googleLoginSchema = z.object({
  credential: z.string().trim().min(10, 'Google credential token is required.'),
});

const googleClient = new OAuth2Client();

const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(10).max(20),
  line1: z.string().trim().min(4).max(255),
  line2: z.string().trim().max(255).optional().nullable(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pinCode: z.string().trim().regex(/^[1-9][0-9]{5}$/, 'Valid 6-digit PIN code required'),
  isDefault: z.boolean().optional(),
});

function getAuthCookieBaseOptions() {
  const isHttpsDeployment =
    env.nodeEnv === 'production' &&
    (env.backendPublicUrl.startsWith('https://') ||
      env.primaryFrontendUrl.startsWith('https://'));

  return {
    httpOnly: true,
    sameSite: (isHttpsDeployment ? 'none' : 'lax') as 'none' | 'lax',
    secure: isHttpsDeployment,
  };
}

function setAuthCookie(res: import('express').Response, token: string) {
  res.cookie('splendor_token', token, {
    ...getAuthCookieBaseOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

router.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const existing = await UserModel.findOne({ email }).lean();
    if (existing) {
      throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const userDoc = await UserModel.create({
      name: data.name,
      email,
      phone: data.phone || null,
      passwordHash,
      role: 'CUSTOMER',
    });

    const user = {
      id: userDoc.id,
      name: userDoc.name,
      email: userDoc.email,
      phone: userDoc.phone,
      role: userDoc.role,
      createdAt: userDoc.createdAt,
    };

    const token = signAuthToken({ userId: user.id, role: user.role, email: user.email });
    setAuthCookie(res, token);

    res.status(201).json({ success: true, user, token });
  })
);

router.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const user = await UserModel.findOne({ email });
    if (!user || !user.isActive) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const valid = await user.comparePassword(data.password);
    if (!valid) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const token = signAuthToken({ userId: user.id, role: user.role, email: user.email });
    setAuthCookie(res, token);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  })
);

router.post(
  '/admin-login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const email = data.email.toLowerCase();

    const user = await UserModel.findOne({ email });
    if (!user || !user.isActive) {
      throw new AppError('Invalid admin credentials.', 401, 'INVALID_CREDENTIALS');
    }

    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      throw new AppError('This account does not have admin access.', 403, 'FORBIDDEN');
    }

    const valid = await user.comparePassword(data.password);
    if (!valid) {
      throw new AppError('Invalid admin credentials.', 401, 'INVALID_CREDENTIALS');
    }

    const token = signAuthToken({ userId: user.id, role: user.role, email: user.email });
    setAuthCookie(res, token);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  })
);

router.get('/google/status', (_req, res) => {
  res.json({
    success: true,
    configured: Boolean(env.googleClientId),
    clientId: env.googleClientId || null,
  });
});

router.post(
  '/google',
  authLimiter,
  asyncHandler(async (req, res) => {
    if (!env.googleClientId) {
      throw new AppError(
        'Google Sign-In is not configured on the server. Set GOOGLE_CLIENT_ID in backend environment variables.',
        503,
        'GOOGLE_OAUTH_NOT_CONFIGURED'
      );
    }

    const { credential } = googleLoginSchema.parse(req.body);
    let payload: import('google-auth-library').TokenPayload | undefined;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: env.googleClientId,
      });
      payload = ticket.getPayload();
    } catch {
      throw new AppError('Invalid or expired Google sign-in token.', 401, 'INVALID_GOOGLE_TOKEN');
    }

    if (!payload?.email || !payload.email_verified) {
      throw new AppError(
        'Google account email must be verified before signing in.',
        401,
        'GOOGLE_EMAIL_UNVERIFIED'
      );
    }

    const email = payload.email.toLowerCase();
    let user = await UserModel.findOne({ email });

    if (!user) {
      user = await UserModel.create({
        name: payload.name?.trim() || email.split('@')[0],
        email,
        phone: null,
        passwordHash: null,
        googleId: payload.sub,
        authProvider: 'GOOGLE',
        role: 'CUSTOMER',
      });
    } else {
      if (!user.isActive) {
        throw new AppError('This account is inactive.', 401, 'ACCOUNT_INACTIVE');
      }
      if (!user.googleId && payload.sub) {
        user.googleId = payload.sub;
        await user.save();
      }
    }

    const token = signAuthToken({ userId: user.id, role: user.role, email: user.email });
    setAuthCookie(res, token);

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  })
);

router.post('/logout', (_req, res) => {
  res.clearCookie('splendor_token', getAuthCookieBaseOptions());
  res.json({ success: true, message: 'Logged out.' });
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const [userDoc, addresses] = await Promise.all([
      UserModel.findById(req.user!.id).select('name email phone role createdAt'),
      AddressModel.find({ userId: req.user!.id }).sort({ isDefault: -1, createdAt: -1 }),
    ]);
    if (!userDoc) throw new AppError('User not found.', 404);

    res.json({
      success: true,
      user: {
        ...userDoc.toJSON(),
        addresses: addresses.map((a) => a.toJSON()),
      },
    });
  })
);

router.put(
  '/profile',
  requireAuth,
  asyncHandler(async (req, res) => {
    const schema = z.object({
      name: z.string().trim().min(2).max(120),
      phone: z.string().trim().max(20).optional().nullable(),
    });
    const data = schema.parse(req.body);
    const user = await UserModel.findByIdAndUpdate(
      req.user!.id,
      { name: data.name, phone: data.phone || null },
      { new: true }
    ).select('name email phone role');
    res.json({ success: true, user });
  })
);

router.post(
  '/addresses',
  requireAuth,
  asyncHandler(async (req, res) => {
    const data = addressSchema.parse(req.body);
    if (data.isDefault) {
      await AddressModel.updateMany({ userId: req.user!.id }, { isDefault: false });
    }
    const address = await AddressModel.create({
      ...data,
      line2: data.line2 || null,
      userId: req.user!.id,
    });
    res.status(201).json({ success: true, address });
  })
);

router.delete(
  '/addresses/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const deleted = await AddressModel.findOneAndDelete({ _id: id, userId: req.user!.id });
    if (!deleted) throw new AppError('Address not found.', 404);
    res.json({ success: true });
  })
);

export default router;
