import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/app.js';
import { CategoryModel, ProductModel } from '../src/models/index.js';

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

test('GET /api/health returns catalogue service ok', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { success: boolean; service: string };
    assert.equal(body.success, true);
    assert.equal(body.service, 'Splendor Interiors Catalogue API');
  });
});

test('GET /api/delivery-check validates Rajamahendravaram PIN codes', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/delivery-check?pinCode=533105`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      success: boolean;
      result: { serviceable: boolean; zone: string; installationAvailable: boolean };
    };
    assert.equal(body.result.serviceable, true);
    assert.equal(body.result.zone, 'LOCAL_RAJAMAHENDRAVARAM');
    assert.equal(body.result.installationAvailable, true);
  });
});

test('Protected admin endpoints reject unauthenticated requests with 401', async () => {
  await withServer(async (baseUrl) => {
    const endpoints = [
      { method: 'GET', path: '/api/admin/overview' },
      { method: 'GET', path: '/api/admin/inquiries' },
      { method: 'PATCH', path: '/api/admin/inventory/1' },
      { method: 'PATCH', path: '/api/admin/products/1/flags' },
    ];
    for (const ep of endpoints) {
      const res = await fetch(`${baseUrl}${ep.path}`, { method: ep.method });
      assert.equal(res.status, 401);
      const body = (await res.json()) as { success: boolean; code: string };
      assert.equal(body.success, false);
      assert.equal(body.code, 'UNAUTHORIZED');
    }
  });
});

test('Removed cart and order endpoints return 404', async () => {
  await withServer(async (baseUrl) => {
    const cartRes = await fetch(`${baseUrl}/api/cart`);
    assert.equal(cartRes.status, 404);
    const orderRes = await fetch(`${baseUrl}/api/orders/checkout`, { method: 'POST' });
    assert.equal(orderRes.status, 404);
  });
});

test('POST /api/inquiries validates required customer enquiry fields', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A' }),
    });
    assert.equal(res.status, 400);
    const body = (await res.json()) as { success: boolean; code: string };
    assert.equal(body.success, false);
    assert.equal(body.code, 'VALIDATION_ERROR');
  });
});

test('GET /robots.txt returns valid crawler rules without checkout disallow', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.match(text, /Disallow: \/admin/);
    assert.doesNotMatch(text, /Disallow: \/checkout/);
    assert.match(text, /Sitemap:/);
  });
});

test('CORS allows localhost and Render frontend origins (including OPTIONS preflight) and blocks unknown origins', async () => {
  await withServer(async (baseUrl) => {
    for (const origin of [
      'http://localhost:5173',
      'https://splendor-interiors-frontend.onrender.com',
      'https://splendor-interiors-docker-frontend.onrender.com',
    ]) {
      const allowed = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: origin },
      });
      assert.equal(allowed.status, 200);
      assert.equal(allowed.headers.get('access-control-allow-origin'), origin);
      assert.equal(allowed.headers.get('access-control-allow-credentials'), 'true');

      const preflight = await fetch(`${baseUrl}/api/categories`, {
        method: 'OPTIONS',
        headers: {
          Origin: origin,
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': 'Authorization, Content-Type',
        },
      });
      assert.equal(preflight.status, 204);
      assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
      assert.equal(preflight.headers.get('access-control-allow-credentials'), 'true');
    }

    const blocked = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'https://unauthorized-example.com' },
    });
    assert.equal(blocked.status, 403);
  });
});

test('GET /api/categories returns active canonical categories with product counts', async () => {
  const originalFind = CategoryModel.find.bind(CategoryModel);
  const originalAggregate = ProductModel.aggregate.bind(ProductModel);

  (CategoryModel as unknown as Record<string, unknown>).find = () => ({
    sort: async () => [
      {
        id: 'cat-kitchens',
        toJSON: () => ({
          id: 'cat-kitchens',
          name: 'Modular Kitchens',
          slug: 'modular-kitchens',
          isActive: true,
        }),
      },
      {
        id: 'cat-wardrobes',
        toJSON: () => ({
          id: 'cat-wardrobes',
          name: 'Wardrobes',
          slug: 'wardrobes',
          isActive: true,
        }),
      },
    ],
  });
  (ProductModel as unknown as Record<string, unknown>).aggregate = async () => [
    { _id: 'cat-kitchens', count: 4 },
    { _id: 'cat-wardrobes', count: 2 },
  ];

  try {
    await withServer(async (baseUrl) => {
      const res = await fetch(`${baseUrl}/api/categories`);
      assert.equal(res.status, 200);
      const body = (await res.json()) as {
        success: boolean;
        categories: Array<{ name: string; slug: string; _count: { products: number } }>;
      };
      assert.equal(body.success, true);
      assert.equal(body.categories.length, 2);
      assert.equal(body.categories[0].name, 'Modular Kitchens');
      assert.equal(body.categories[0]._count.products, 4);
      assert.equal(body.categories[1].name, 'Wardrobes');
      assert.equal(body.categories[1]._count.products, 2);
    });
  } finally {
    (CategoryModel as unknown as Record<string, unknown>).find = originalFind;
    (ProductModel as unknown as Record<string, unknown>).aggregate = originalAggregate;
  }
});

test('GET /api/auth/google/status and POST /api/auth/google handle missing OAuth configuration safely', async () => {
  await withServer(async (baseUrl) => {
    const statusRes = await fetch(`${baseUrl}/api/auth/google/status`);
    assert.equal(statusRes.status, 200);
    const statusBody = (await statusRes.json()) as { success: boolean; configured: boolean };
    assert.equal(statusBody.success, true);

    if (!statusBody.configured) {
      const loginRes = await fetch(`${baseUrl}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: 'fake-token-for-test-check' }),
      });
      assert.equal(loginRes.status, 503);
      const loginBody = (await loginRes.json()) as { success: boolean; code: string };
      assert.equal(loginBody.success, false);
      assert.equal(loginBody.code, 'GOOGLE_OAUTH_NOT_CONFIGURED');
    }
  });
});
